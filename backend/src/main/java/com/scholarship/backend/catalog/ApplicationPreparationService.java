package com.scholarship.backend.catalog;

import com.fasterxml.jackson.databind.JsonNode;
import com.scholarship.backend.eligibility.EligibilityEngine;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.exception.BadRequestException;
import com.scholarship.backend.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import static com.scholarship.backend.catalog.ApplicationDraft.Status.*;
import static com.scholarship.backend.catalog.CatalogVersion.Status.PUBLISHED;

@Service
@RequiredArgsConstructor
@Transactional
class ApplicationPreparationService {
    private final ApplicationDraftRepository drafts;
    private final CatalogVersionRepository versions;
    private final CatalogScholarshipRepository scholarships;
    private final StudentEligibilityService eligibility;
    private final GuidelineService guidelines;
    private final EligibilityEngine engine = new EligibilityEngine();

    record ChecklistItem(UUID id, String code, String label, boolean required, JsonNode source,
                         ApplicationChecklistItem.Availability availability) {}
    record Readiness(int requiredCount, int availableRequiredCount, boolean canMarkReady, List<String> blockers,
                     EligibilityEngine.Status eligibilityStatus, EligibilityEngine.Availability availability,
                     List<String> missingProfileFields) {}
    record Guideline(UUID versionId, UUID scholarshipId, String title, String provider, String academicYear,
                     int revision, CatalogVersion.Status policyStatus, CatalogDraft.Provenance provenance,
                     String summary, LocalDate deadline, String sourceTitle, String sourceUrl,
                     LocalDate sourceReviewedAt, String demoReferenceText, String officialApplicationUrl,
                     List<GuidelineService.Metadata> documents) {}
    record Summary(UUID id, String title, String provider, String academicYear,
                   StudentEligibilityService.ApplicationType applicationType, ApplicationDraft.Status status,
                   CatalogVersion.Status policyStatus, CatalogDraft.Provenance provenance,
                   int availableRequiredCount, int requiredCount) {}
    record Detail(UUID id, StudentEligibilityService.ApplicationType applicationType, ApplicationDraft.Status status,
                  Instant selfReportedAppliedAt, Guideline guideline, List<ChecklistItem> checklist, Readiness readiness) {}
    record Creation(Detail draft, boolean created) {}

    public Creation create(String email, UUID versionId, StudentEligibilityService.ApplicationType type) {
        User student = eligibility.student(email);
        // Coordinate retries and publication with the catalog's scholarship lock.
        lockPolicy(versionId);
        var existing = drafts.findByStudentIdAndPolicyIdAndApplicationType(student.getId(), versionId, type);
        var facts = eligibility.readProfile(student);
        var asOf = CatalogService.today();
        if (existing.isPresent()) return new Creation(detail(existing.get(), facts, asOf), false);

        var version = versions.findByIdAndStatus(versionId, PUBLISHED)
                .orElseThrow(ApplicationPreparationService::missingPolicy);
        var draft = drafts.saveAndFlush(new ApplicationDraft(student, version, type));
        return new Creation(detail(draft, facts, asOf), true);
    }

    public CatalogService.ListPage<Summary> list(String email, ApplicationDraft.Status status, int page, int size) {
        if (page < 0 || size < 1 || size > 50) throw new BadRequestException("Use page >= 0 and size 1–50.");
        var student = eligibility.student(email);
        var facts = eligibility.readProfile(student);
        var asOf = CatalogService.today();
        var matches = new ArrayList<Summary>();
        for (var draft : drafts.findAllByStudentIdOrderByUpdatedAtDescIdAsc(student.getId())) {
            var readiness = readiness(draft, checklist(draft), facts, asOf);
            reconcile(draft, readiness);
            if (status == null || draft.getStatus() == status) {
                var policy = draft.getPolicy();
                matches.add(new Summary(draft.getId(), policy.getDraft().title(), policy.getDraft().provider(),
                        policy.getDraft().academicYear(), draft.getApplicationType(), draft.getStatus(),
                        policy.getStatus(), policy.getDraft().provenance(),
                        readiness.availableRequiredCount(), readiness.requiredCount()));
            }
        }
        PageRequest request = PageRequest.of(page, size);
        int from = (int) Math.min(request.getOffset(), matches.size());
        int to = from + Math.min(size, matches.size() - from);
        return CatalogService.ListPage.from(new PageImpl<>(matches.subList(from, to), request, matches.size()));
    }

    public Detail get(String email, UUID id) {
        User student = eligibility.student(email);
        return detail(owned(id, student), eligibility.readProfile(student), CatalogService.today());
    }

    @Transactional(readOnly = true)
    public Guideline guideline(String email, UUID id) {
        return guideline(owned(id, eligibility.student(email)).getPolicy());
    }

    public Detail updateChecklist(String email, UUID id, UUID itemId, ApplicationChecklistItem.Availability availability) {
        User student = eligibility.student(email);
        var draft = lockOwned(id, student);
        var item = draft.getChecklist().stream().filter(candidate -> candidate.getId().equals(itemId)).findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Checklist item was not found."));
        if (!draft.checklistEditable()) throw new CatalogConflictException("This draft's checklist is read-only.");
        if (item.getAvailability() != availability) {
            item.mark(availability);
            draft.touch();
        }
        return detail(draft, eligibility.readProfile(student), CatalogService.today());
    }

    public Detail changeStatus(String email, UUID id, ApplicationDraft.Status requested) {
        User student = eligibility.student(email);
        if (requested == READY) {
            lockPolicy(drafts.ownedPolicyId(id, student.getId()).orElseThrow(ApplicationPreparationService::missingDraft));
        }
        var draft = lockOwned(id, student);
        var facts = eligibility.readProfile(student);
        var asOf = CatalogService.today();
        var checklist = checklist(draft);
        var readiness = readiness(draft, checklist, facts, asOf);
        reconcile(draft, readiness);
        if (requested != draft.getStatus()) {
            switch (requested) {
                case READY -> {
                    if (!readiness.canMarkReady()) {
                        if (!draft.checklistEditable()) throw new CatalogConflictException("Completed drafts cannot be reopened.");
                        throw new CatalogConflictException(String.join(" ", readiness.blockers()));
                    }
                }
                case APPLIED_EXTERNALLY -> {
                    if (!draft.checklistEditable()) throw new CatalogConflictException("Only active drafts can be marked applied.");
                }
                case ARCHIVED -> { }
                case PREPARING -> throw new CatalogConflictException("This draft cannot return to preparing.");
            }
            draft.changeStatus(requested);
        }
        if (!draft.checklistEditable() && readiness.canMarkReady()) {
            readiness = new Readiness(readiness.requiredCount(), readiness.availableRequiredCount(), false,
                    readiness.blockers(), readiness.eligibilityStatus(), readiness.availability(),
                    readiness.missingProfileFields());
        }
        return view(draft, checklist, readiness);
    }

    private ApplicationDraft owned(UUID id, User student) {
        return drafts.findByIdAndStudentId(id, student.getId()).orElseThrow(ApplicationPreparationService::missingDraft);
    }

    private ApplicationDraft lockOwned(UUID id, User student) {
        return drafts.lockOwned(id, student.getId()).orElseThrow(ApplicationPreparationService::missingDraft);
    }

    private void lockPolicy(UUID versionId) {
        var parent = versions.parentId(versionId).orElseThrow(ApplicationPreparationService::missingPolicy);
        scholarships.lockById(parent.getScholarshipId()).orElseThrow(ApplicationPreparationService::missingPolicy);
    }

    private Detail detail(ApplicationDraft draft, StudentEligibilityService.StudentFacts facts, LocalDate asOf) {
        var checklist = checklist(draft);
        var readiness = readiness(draft, checklist, facts, asOf);
        reconcile(draft, readiness);
        return view(draft, checklist, readiness);
    }

    private Detail view(ApplicationDraft draft, List<ChecklistItem> checklist, Readiness readiness) {
        return new Detail(draft.getId(), draft.getApplicationType(), draft.getStatus(), draft.getSelfReportedAppliedAt(),
                guideline(draft.getPolicy()), checklist, readiness);
    }

    private static List<ChecklistItem> checklist(ApplicationDraft draft) {
        var items = draft.getChecklist().stream()
                .collect(Collectors.toMap(ApplicationChecklistItem::getDocumentTypeCode, Function.identity()));
        var checklist = new ArrayList<ChecklistItem>();
        draft.getPolicy().getDraft().documentRequirements().forEach(requirement -> {
            var item = items.get(requirement.path("documentTypeCode").textValue());
            checklist.add(new ChecklistItem(item.getId(), item.getDocumentTypeCode(), requirement.path("label").textValue(),
                    requirement.path("required").booleanValue(), requirement.path("source"), item.getAvailability()));
        });
        return List.copyOf(checklist);
    }

    private Readiness readiness(ApplicationDraft draft, List<ChecklistItem> checklist,
                                StudentEligibilityService.StudentFacts facts, LocalDate asOf) {
        var policy = draft.getPolicy();
        var details = policy.getDraft();
        var evaluation = eligibility.evaluatePolicy(policy, draft.getApplicationType(), facts, asOf);
        var availability = engine.availability(details.startDate(), details.deadline(), asOf);
        int required = 0;
        int available = 0;
        for (var item : checklist) {
            if (item.required()) {
                required++;
                if (item.availability() == ApplicationChecklistItem.Availability.AVAILABLE) available++;
            }
        }
        var blockers = new ArrayList<String>();
        if (policy.getStatus() != PUBLISHED) blockers.add("This policy version is no longer current.");
        if (availability != EligibilityEngine.Availability.OPEN) blockers.add("The application window is not open.");
        switch (evaluation.eligibilityStatus()) {
            case NOT_ELIGIBLE -> blockers.add("Your saved profile does not meet the policy rules.");
            case MORE_INFORMATION_REQUIRED -> blockers.add("The policy needs more profile information.");
            case MANUAL_VERIFICATION_REQUIRED -> blockers.add("The policy requires manual verification.");
            case POTENTIALLY_ELIGIBLE -> { }
        }
        if (available < required) blockers.add("Mark every required document as available.");
        return new Readiness(required, available, draft.checklistEditable() && blockers.isEmpty(),
                List.copyOf(blockers), evaluation.eligibilityStatus(), availability, evaluation.missingProfileFields());
    }

    private static void reconcile(ApplicationDraft draft, Readiness readiness) {
        if (draft.getStatus() == READY && !readiness.canMarkReady()) draft.changeStatus(PREPARING);
    }

    private Guideline guideline(CatalogVersion policy) {
        var draft = policy.getDraft();
        return new Guideline(policy.getId(), policy.getScholarship().getId(), draft.title(), draft.provider(),
                draft.academicYear(), policy.getRevision(), policy.getStatus(), draft.provenance(), draft.summary(),
                draft.deadline(), draft.sourceTitle(), draft.sourceUrl(), draft.sourceReviewedAt(),
                draft.demoReferenceText(), draft.officialApplicationUrl(), guidelines.metadataForVersion(policy.getId()));
    }

    private static ResourceNotFoundException missingDraft() {
        return new ResourceNotFoundException("Application draft was not found.");
    }

    private static ResourceNotFoundException missingPolicy() {
        return new ResourceNotFoundException("Published version was not found.");
    }
}
