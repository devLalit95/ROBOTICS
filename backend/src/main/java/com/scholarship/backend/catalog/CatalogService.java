package com.scholarship.backend.catalog;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.scholarship.backend.eligibility.EligibilityEngine;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.exception.BadRequestException;
import com.scholarship.backend.exception.ResourceNotFoundException;
import com.scholarship.backend.exception.UnauthorizedException;
import com.scholarship.backend.repository.UserRepository;
import com.scholarship.backend.repository.StudentProfileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;

import static com.scholarship.backend.catalog.CatalogVersion.Status.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
class CatalogService {
    private static final ZoneId INDIA = ZoneId.of("Asia/Kolkata");
    private final CatalogScholarshipRepository scholarships;
    private final CatalogVersionRepository versions;
    private final UserRepository users;
    private final SavedScholarshipRepository bookmarks;
    private final StudentProfileRepository profiles;
    private final ObjectMapper json;
    private final EligibilityEngine engine = new EligibilityEngine();

    record VersionView(UUID id, UUID scholarshipId, String slug, int revision, CatalogVersion.Status status,
                       long lockVersion, Instant publishedAt, EligibilityEngine.Availability availability,
                       CatalogDraft draft) {
        @JsonProperty("rulesJsonText")
        String rulesJsonText() {
            return draft.rulesJson() == null ? null : draft.rulesJson().toPrettyString();
        }
    }

    record Summary(UUID id, UUID versionId, String slug, String title, String provider, String academicYear,
                   CatalogDraft.ProviderType providerType, CatalogDraft.Provenance provenance,
                   String summary, LocalDate deadline, EligibilityEngine.Availability availability) {}

    record Detail(UUID id, UUID versionId, String slug, int revision,
                  EligibilityEngine.Availability availability, CatalogDraft policy, boolean saved) {}

    record ListPage<T>(List<T> items, int page, int size, long totalElements, int totalPages) {
        static <T> ListPage<T> from(Page<T> page) {
            return new ListPage<>(page.getContent(), page.getNumber(), page.getSize(),
                    page.getTotalElements(), page.getTotalPages());
        }
    }

    record Validation(boolean publishable, List<String> errors) {}

    record StudentEvaluation(UUID scholarshipVersionId, LocalDateTime profileUpdatedAt, LocalDate asOf,
                             EligibilityEngine.Status eligibilityStatus, EligibilityEngine.Availability availability,
                             EligibilityEngine.Result resultTree, List<String> missingProfileFields,
                             List<String> manualChecks, String disclaimer) {}

    enum ApplicationType { FRESH, RENEWAL }

    public ListPage<VersionView> adminList(CatalogVersion.Status status, String q, int page, int size) {
        return ListPage.from(search(status, q, page, size).map(version -> view(version, today())));
    }

    public ListPage<Summary> catalog(String q, int page, int size) {
        LocalDate asOf = today();
        return ListPage.from(search(PUBLISHED, q, page, size).map(version -> {
            var draft = version.getDraft();
            var scholarship = version.getScholarship();
            return new Summary(scholarship.getId(), version.getId(), scholarship.getSlug(), draft.title(),
                    draft.provider(), draft.academicYear(), draft.providerType(), draft.provenance(),
                    draft.summary(), draft.deadline(), availability(draft, asOf));
        }));
    }

    public Detail current(UUID scholarshipId, String email) {
        var version = versions.findByScholarshipIdAndStatus(scholarshipId, PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Published scholarship was not found."));
        return new Detail(scholarshipId, version.getId(), version.getScholarship().getSlug(),
                version.getRevision(), availability(version.getDraft(), today()), version.getDraft(),
                bookmarks.existsByStudentEmailAndScholarshipId(email, scholarshipId));
    }

    public VersionView get(UUID versionId) {
        return view(requireVersion(versionId), today());
    }

    public StudentEvaluation evaluate(UUID versionId, ApplicationType applicationType, String email) {
        var version = versions.findByIdAndStatus(versionId, PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Published version was not found."));
        var user = users.findByEmail(email).filter(account -> account.isEnabled() && account.getRole() == User.Role.STUDENT)
                .orElseThrow(() -> new UnauthorizedException("Student account is unavailable."));
        var profile = profiles.findByUserId(user.getId());
        ObjectNode facts = json.createObjectNode().put("fullName", user.getName());
        profile.ifPresent(data -> {
            if (data.getDateOfBirth() != null) facts.put("dateOfBirth", data.getDateOfBirth().toString());
            facts.put("gender", data.getGender());
            facts.put("category", data.getCategory());
            facts.put("residenceState", data.getState());
            facts.put("domicileState", data.getDomicile());
            facts.put("disabilityStatus", data.getDisabilityStatus());
            putNumber(facts, "annualFamilyIncome", data.getAnnualFamilyIncome());
            var education = data.getEducation();
            if (education != null) {
                facts.put("educationLevel", education.getEducationLevel());
                facts.put("courseCode", education.getCourse());
                facts.put("institutionName", education.getUniversity());
                facts.put("academicYear", education.getYear());
                putNumber(facts, "tenthPercent", education.getPercentage10th());
                putNumber(facts, "twelfthPercent", education.getPercentage12th());
                putNumber(facts, "graduationPercent", education.getPercentageGraduation());
            }
        });
        if (applicationType != null) facts.put("applicationType", applicationType.name());
        LocalDate asOf = today();
        var evaluation = engine.evaluate(version.getDraft().rulesJson(), facts, asOf);
        return new StudentEvaluation(versionId, profile.map(data -> data.getUpdatedAt()).orElse(null), asOf,
                evaluation.eligibilityStatus(), availability(version.getDraft(), asOf), evaluation.resultTree(),
                evaluation.missingProfileFields(), evaluation.manualChecks(), evaluation.disclaimer());
    }

    private static void putNumber(ObjectNode facts, String field, Double value) {
        if (value != null && Double.isFinite(value)) facts.put(field, value);
    }

    @Transactional
    public VersionView create(String slug, CatalogDraft draft) {
        validateDraft(draft);
        if (scholarships.existsBySlug(slug)) throw new CatalogConflictException("Scholarship slug already exists.");
        CatalogScholarship scholarship;
        try {
            scholarship = scholarships.saveAndFlush(new CatalogScholarship(slug, draft));
        } catch (DataIntegrityViolationException exception) {
            throw new CatalogConflictException("Scholarship slug already exists.");
        }
        return view(versions.saveAndFlush(new CatalogVersion(scholarship, 1, draft)), today());
    }

    @Transactional
    public VersionView newDraft(UUID scholarshipId, UUID cloneVersionId, CatalogDraft draft) {
        CatalogScholarship scholarship = lockScholarship(scholarshipId);
        if ((cloneVersionId == null) == (draft == null)) {
            throw new BadRequestException("Provide either draft metadata or a version to clone.");
        }
        if (cloneVersionId != null) {
            CatalogVersion source = requireVersion(cloneVersionId);
            if (!source.getScholarship().getId().equals(scholarshipId)) {
                throw new ResourceNotFoundException("Version was not found for this scholarship.");
            }
            draft = source.getDraft();
        }
        validateDraft(draft);
        int revision = versions.latestRevision(scholarshipId, draft.academicYear()) + 1;
        return view(versions.saveAndFlush(new CatalogVersion(scholarship, revision, draft)), today());
    }

    @Transactional
    public VersionView update(UUID versionId, long lockVersion, CatalogDraft draft) {
        var version = lockVersion(versionId);
        requireState(version, lockVersion, DRAFT);
        if (!version.getDraft().academicYear().equals(draft.academicYear())) {
            throw new BadRequestException("Create a new draft to change the academic year.");
        }
        validateDraft(draft);
        version.replaceDraft(draft);
        return saveView(version);
    }

    public Validation validate(UUID versionId) {
        List<String> errors = publicationErrors(requireVersion(versionId).getDraft());
        return new Validation(errors.isEmpty(), List.copyOf(errors));
    }

    public EligibilityEngine.Evaluation preview(UUID versionId, JsonNode syntheticProfile) {
        try {
            return engine.evaluate(requireVersion(versionId).getDraft().rulesJson(), syntheticProfile, today());
        } catch (IllegalArgumentException exception) {
            throw new BadRequestException(exception.getMessage());
        }
    }

    @Transactional
    public VersionView publish(UUID versionId, long lockVersion, String reviewerEmail) {
        var version = lockVersion(versionId);
        requireState(version, lockVersion, DRAFT);
        List<String> errors = publicationErrors(version.getDraft());
        if (!errors.isEmpty()) throw new BadRequestException(String.join(" ", errors));

        var reviewer = users.findByEmail(reviewerEmail)
                .filter(user -> user.isEnabled() && user.getRole() == User.Role.ADMIN)
                .orElseThrow(() -> new UnauthorizedException("Administrator account is unavailable."));
        versions.findByScholarshipIdAndStatus(version.getScholarship().getId(), PUBLISHED).ifPresent(previous -> {
            previous.supersede();
            versions.saveAndFlush(previous);
        });
        version.publish(reviewer);
        return saveView(version);
    }

    @Transactional
    public VersionView archive(UUID versionId, long lockVersion) {
        var version = lockVersion(versionId);
        requireState(version, lockVersion, PUBLISHED);
        version.archive();
        return saveView(version);
    }

    @Transactional
    public void discard(UUID versionId, long lockVersion) {
        var version = lockVersion(versionId);
        requireState(version, lockVersion, DRAFT);
        versions.delete(version);
    }

    private List<String> publicationErrors(CatalogDraft draft) {
        List<String> errors = new ArrayList<>();
        if (draft.summary() == null || draft.summary().isBlank()) errors.add("Provide a summary.");
        if (draft.providerType() == null) errors.add("Specify a provider type.");
        if (draft.sourceTitle() == null || draft.sourceTitle().isBlank()) errors.add("Provide a source title.");
        if (draft.sourceReviewedAt() == null || draft.sourceReviewedAt().isAfter(today())) {
            errors.add("Provide a valid source review date.");
        }
        if (draft.provenance() == CatalogDraft.Provenance.DEMO) {
            if (draft.demoReferenceText() == null || draft.demoReferenceText().isBlank()) {
                errors.add("Provide the labelled synthetic reference text.");
            }
            if (draft.sourceUrl() != null) errors.add("Use an inline reference for a demonstration policy.");
        } else if (draft.sourceUrl() == null) {
            errors.add("Provide the reviewed public reference URL.");
        }
        if (draft.rulesJson() == null || draft.rulesJson().isNull()) errors.add("Provide eligibility rules.");
        if (!draft.documentRequirementsReviewed() || draft.documentRequirements() == null) {
            errors.add("Review document requirements and specify a list, including an empty list if none apply.");
        }
        if (errors.isEmpty()) {
            try {
                verifyRuleEvidence(draft, draft.rulesJson());
                for (JsonNode requirement : draft.documentRequirements()) {
                    verifyEvidence(draft, requirement.path("source"));
                }
            } catch (IllegalArgumentException exception) {
                errors.add(exception.getMessage());
            }
        }
        return errors;
    }

    private void validateDraft(CatalogDraft draft) {
        try {
            int year = Integer.parseInt(draft.academicYear().substring(0, 4));
            if (year == 0 || (year + 1) % 100 != Integer.parseInt(draft.academicYear().substring(5))) {
                throw new IllegalArgumentException("Academic year must contain consecutive years.");
            }
            availability(draft, today());
            validateUrl(draft.sourceUrl());
            validateUrl(draft.officialApplicationUrl());
            if (draft.rulesJson() != null && !draft.rulesJson().isNull()) engine.validate(draft.rulesJson());
            validateRequirements(draft.documentRequirements());
        } catch (IllegalArgumentException exception) {
            throw new BadRequestException(exception.getMessage());
        }
    }

    private static void validateRequirements(JsonNode requirements) {
        if (requirements == null) return;
        if (!requirements.isArray() || requirements.size() > 50) {
            throw new IllegalArgumentException("Document requirements must be an array of at most 50 items.");
        }
        var codes = new HashSet<String>();
        for (JsonNode item : requirements) {
            String code = item.path("documentTypeCode").asText("");
            String label = item.path("label").asText("");
            if (!item.isObject() || !item.path("documentTypeCode").isTextual() || !code.matches("[A-Z][A-Z0-9_]{0,49}")
                    || !codes.add(code) || !item.path("label").isTextual() || label.isBlank() || label.length() > 200
                    || !item.path("required").isBoolean() || !item.path("source").isObject()) {
                throw new IllegalArgumentException("Each document requirement needs a unique code, a label, a required flag and a source.");
            }
        }
    }

    private static void verifyRuleEvidence(CatalogDraft draft, JsonNode rule) {
        if (rule.has("conditions")) {
            rule.path("conditions").forEach(child -> verifyRuleEvidence(draft, child));
        } else {
            verifyEvidence(draft, rule.path("source"));
        }
    }

    private static void verifyEvidence(CatalogDraft draft, JsonNode source) {
        String excerpt = source.path("excerpt").asText("");
        boolean demo = draft.provenance() == CatalogDraft.Provenance.DEMO;
        if (source.has("documentId") || !source.path("excerpt").isTextual() || excerpt.isBlank()
                || !source.path("section").isTextual() || source.path("section").textValue().isBlank()
                || !Objects.equals(draft.sourceTitle(), source.path("title").textValue())
                || !Objects.equals(draft.sourceUrl(), source.path("url").textValue())
                || demo != (source.path("demoReference").isBoolean() && source.path("demoReference").booleanValue())) {
            throw new IllegalArgumentException("Each rule and document requirement must cite this version's reviewed reference and excerpt.");
        }
        if (demo && !draft.demoReferenceText().contains(excerpt)) {
            throw new IllegalArgumentException("Synthetic excerpts must occur in the stored synthetic reference text.");
        }
    }

    private static void validateUrl(String url) {
        if (url == null) return;
        URI uri = URI.create(url);
        if (uri.getHost() == null || uri.getUserInfo() != null
                || !("https".equalsIgnoreCase(uri.getScheme()) || "http".equalsIgnoreCase(uri.getScheme()))) {
            throw new IllegalArgumentException("Reference and application URLs must use HTTP or HTTPS.");
        }
    }

    private Page<CatalogVersion> search(CatalogVersion.Status status, String q, int page, int size) {
        if (page < 0 || size < 1 || size > 50 || q.length() > 200) {
            throw new BadRequestException("Use page >= 0, size 1–50 and a search term of at most 200 characters.");
        }
        String pattern = "%" + q.strip().toLowerCase(Locale.ROOT).replace("!", "!!")
                .replace("%", "!%").replace("_", "!_") + "%";
        return versions.search(status, pattern,
                PageRequest.of(page, size, Sort.by("draft.title", "id")));
    }

    private CatalogVersion lockVersion(UUID id) {
        UUID parentId = versions.parentId(id)
                .orElseThrow(() -> new ResourceNotFoundException("Version was not found.")).getScholarshipId();
        lockScholarship(parentId);
        return requireVersion(id);
    }

    private CatalogScholarship lockScholarship(UUID id) {
        return scholarships.lockById(id).orElseThrow(() -> new ResourceNotFoundException("Scholarship was not found."));
    }

    private CatalogVersion requireVersion(UUID id) {
        return versions.findById(id).orElseThrow(() -> new ResourceNotFoundException("Version was not found."));
    }

    private static void requireState(CatalogVersion version, long lockVersion, CatalogVersion.Status expected) {
        if (version.getLockVersion() != lockVersion || version.getStatus() != expected) {
            throw new CatalogConflictException("Version changed or is no longer " + expected + ". Reload it and try again.");
        }
    }

    private VersionView saveView(CatalogVersion version) {
        return view(versions.saveAndFlush(version), today());
    }

    private VersionView view(CatalogVersion version, LocalDate date) {
        var scholarship = version.getScholarship();
        return new VersionView(version.getId(), scholarship.getId(), scholarship.getSlug(), version.getRevision(),
                version.getStatus(), version.getLockVersion(), version.getPublishedAt(),
                availability(version.getDraft(), date), version.getDraft());
    }

    private EligibilityEngine.Availability availability(CatalogDraft draft, LocalDate asOf) {
        return engine.availability(draft.startDate(), draft.deadline(), asOf);
    }

    private static LocalDate today() {
        return LocalDate.now(INDIA);
    }
}
