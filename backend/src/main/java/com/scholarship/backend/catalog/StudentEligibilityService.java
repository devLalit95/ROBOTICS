package com.scholarship.backend.catalog;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.scholarship.backend.eligibility.EligibilityEngine;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.exception.BadRequestException;
import com.scholarship.backend.exception.ResourceNotFoundException;
import com.scholarship.backend.exception.UnauthorizedException;
import com.scholarship.backend.repository.StudentProfileRepository;
import com.scholarship.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

import static com.scholarship.backend.catalog.CatalogVersion.Status.PUBLISHED;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StudentEligibilityService {
    private static final Comparator<Recommendation> RANKING = Comparator
            .comparingInt((Recommendation item) -> eligibilityRank(item.eligibilityStatus()))
            .thenComparingInt(item -> windowRank(item.scholarship().availability()))
            .thenComparing(item -> item.scholarship().deadline(), Comparator.nullsLast(Comparator.naturalOrder()))
            .thenComparing(item -> item.scholarship().title(), String.CASE_INSENSITIVE_ORDER)
            .thenComparing(item -> item.scholarship().id());

    private final CatalogVersionRepository versions;
    private final UserRepository users;
    private final StudentProfileRepository profiles;
    private final ObjectMapper json;
    private final EligibilityEngine engine = new EligibilityEngine();

    public record StudentEvaluation(UUID scholarshipVersionId, LocalDateTime profileUpdatedAt, LocalDate asOf,
                             EligibilityEngine.Status eligibilityStatus, EligibilityEngine.Availability availability,
                             EligibilityEngine.Result resultTree, List<String> missingProfileFields,
                             List<String> manualChecks, String disclaimer) {}

    public enum ApplicationType { FRESH, RENEWAL }

    record Recommendation(CatalogService.Summary scholarship, EligibilityEngine.Status eligibilityStatus,
                          List<String> missingProfileFields, String explanation) {}

    record StudentFacts(ObjectNode values, LocalDateTime updatedAt) {}

    public StudentEvaluation evaluate(UUID versionId, ApplicationType applicationType, String email) {
        var version = versions.findByIdAndStatus(versionId, PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Published version was not found."));
        var facts = readProfile(student(email));
        LocalDate asOf = CatalogService.today();
        var evaluation = evaluatePolicy(version, applicationType, facts, asOf);
        return new StudentEvaluation(versionId, facts.updatedAt(), asOf, evaluation.eligibilityStatus(),
                availability(version.getDraft(), asOf), evaluation.resultTree(), evaluation.missingProfileFields(),
                evaluation.manualChecks(), evaluation.disclaimer());
    }

    public CatalogService.ListPage<Recommendation> recommend(String email, boolean includeClosed, boolean includeUnknown,
                                                              int page, int size) {
        if (page < 0 || size < 1 || size > 50) throw new BadRequestException("Use page >= 0 and size 1–50.");
        LocalDate asOf = CatalogService.today();
        var facts = readProfile(student(email));
        List<Recommendation> ranked = new ArrayList<>();
        for (var version : versions.findAllByStatus(PUBLISHED)) {
            var draft = version.getDraft();
            var window = availability(draft, asOf);
            if ((window == EligibilityEngine.Availability.CLOSED && !includeClosed)
                    || (window == EligibilityEngine.Availability.UNKNOWN && !includeUnknown)) continue;

            var evaluation = engine.evaluate(draft.rulesJson(), facts.values(), asOf);
            var status = evaluation.eligibilityStatus();
            if (status == EligibilityEngine.Status.NOT_ELIGIBLE) continue;

            ranked.add(new Recommendation(CatalogService.summary(version, window), status,
                    evaluation.missingProfileFields(), explanation(status)));
        }
        ranked.sort(RANKING);
        PageRequest request = PageRequest.of(page, size);
        int from = (int) Math.min(request.getOffset(), ranked.size());
        int to = from + Math.min(size, ranked.size() - from);
        return CatalogService.ListPage.from(new PageImpl<>(ranked.subList(from, to), request, ranked.size()));
    }

    User student(String email) {
        return users.findByEmail(email).filter(account -> account.isEnabled() && account.getRole() == User.Role.STUDENT)
                .orElseThrow(() -> new UnauthorizedException("Student account is unavailable."));
    }

    EligibilityEngine.Evaluation evaluatePolicy(CatalogVersion version, ApplicationType type, StudentFacts facts,
                                                 LocalDate asOf) {
        ObjectNode values = facts.values();
        if (type != null) values = values.deepCopy().put("applicationType", type.name());
        return engine.evaluate(version.getDraft().rulesJson(), values, asOf);
    }

    StudentFacts readProfile(User user) {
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
        return new StudentFacts(facts, profile.map(data -> data.getUpdatedAt()).orElse(null));
    }

    private static void putNumber(ObjectNode facts, String field, Double value) {
        if (value != null && Double.isFinite(value)) facts.put(field, value);
    }

    private EligibilityEngine.Availability availability(CatalogDraft draft, LocalDate asOf) {
        return engine.availability(draft.startDate(), draft.deadline(), asOf);
    }

    private static int eligibilityRank(EligibilityEngine.Status status) {
        return switch (status) {
            case POTENTIALLY_ELIGIBLE -> 0;
            case MORE_INFORMATION_REQUIRED -> 1;
            case MANUAL_VERIFICATION_REQUIRED -> 2;
            case NOT_ELIGIBLE -> 3;
        };
    }

    private static int windowRank(EligibilityEngine.Availability availability) {
        return switch (availability) {
            case OPEN -> 0;
            case UPCOMING -> 1;
            case UNKNOWN -> 2;
            case CLOSED -> 3;
        };
    }

    private static String explanation(EligibilityEngine.Status status) {
        return switch (status) {
            case POTENTIALLY_ELIGIBLE -> "Your saved profile satisfies the published rules.";
            case MORE_INFORMATION_REQUIRED -> "Add the missing profile details to check this policy.";
            case MANUAL_VERIFICATION_REQUIRED -> "The policy requires manual verification.";
            case NOT_ELIGIBLE -> "Your saved profile does not satisfy the published rules.";
        };
    }
}
