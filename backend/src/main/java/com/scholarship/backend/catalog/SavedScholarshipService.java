package com.scholarship.backend.catalog;

import com.scholarship.backend.eligibility.EligibilityEngine;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.exception.BadRequestException;
import com.scholarship.backend.exception.ResourceNotFoundException;
import com.scholarship.backend.exception.UnauthorizedException;
import com.scholarship.backend.repository.UserRepository;
import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import static com.scholarship.backend.catalog.CatalogVersion.Status.PUBLISHED;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
class SavedScholarshipService {
    private final SavedScholarshipRepository bookmarks;
    private final CatalogScholarshipRepository scholarships;
    private final CatalogVersionRepository versions;
    private final UserRepository users;
    private final EntityManager entityManager;
    private final EligibilityEngine engine = new EligibilityEngine();

    enum Status { CURRENT, UPDATED, ARCHIVED }

    record SavedItem(UUID scholarshipId, UUID currentVersionId, String title, String provider,
                     String academicYear, CatalogDraft.Provenance provenance, Status status,
                     EligibilityEngine.Availability availability, LocalDate deadline, Instant savedAt) {}

    public CatalogService.ListPage<SavedItem> list(String email, int page, int size) {
        if (page < 0 || size < 1 || size > 50) throw new BadRequestException("Use page >= 0 and size 1–50.");
        var saved = bookmarks.findAllByStudentIdOrderByCreatedAtDescScholarshipIdAsc(student(email).getId(),
                PageRequest.of(page, size));
        if (saved.isEmpty()) {
            return new CatalogService.ListPage<>(List.of(), page, size, saved.getTotalElements(), saved.getTotalPages());
        }
        var ids = saved.stream().map(bookmark -> bookmark.getScholarship().getId()).toList();
        var current = versions.findAllByScholarshipIdInAndStatus(ids, PUBLISHED).stream()
                .collect(Collectors.toMap(version -> version.getScholarship().getId(), Function.identity()));
        var asOf = LocalDate.now(ZoneId.of("Asia/Kolkata"));
        return CatalogService.ListPage.from(saved.map(bookmark ->
                item(bookmark, current.get(bookmark.getScholarship().getId()), asOf)));
    }

    @Transactional
    public void save(String email, UUID scholarshipId) {
        User student = student(email);
        scholarships.lockById(scholarshipId)
                .orElseThrow(() -> new ResourceNotFoundException("Published scholarship was not found."));
        if (bookmarks.existsById(new SavedScholarship.Key(student.getId(), scholarshipId))) return;
        var version = versions.findByScholarshipIdAndStatus(scholarshipId, PUBLISHED)
                .orElseThrow(() -> new ResourceNotFoundException("Published scholarship was not found."));
        entityManager.persist(new SavedScholarship(student, version));
    }

    @Transactional
    public void remove(String email, UUID scholarshipId) {
        bookmarks.remove(student(email).getId(), scholarshipId);
    }

    private SavedItem item(SavedScholarship bookmark, CatalogVersion current, LocalDate asOf) {
        var saved = bookmark.getSavedVersion();
        var draft = current == null ? saved.getDraft() : current.getDraft();
        Status status = current == null ? Status.ARCHIVED
                : current.getId().equals(saved.getId()) ? Status.CURRENT : Status.UPDATED;
        var availability = current == null ? null : engine.availability(draft.startDate(), draft.deadline(), asOf);
        return new SavedItem(bookmark.getScholarship().getId(), current == null ? null : current.getId(), draft.title(),
                draft.provider(), draft.academicYear(), draft.provenance(), status, availability, draft.deadline(),
                bookmark.getCreatedAt());
    }

    private User student(String email) {
        return users.findByEmail(email).filter(user -> user.isEnabled() && user.getRole() == User.Role.STUDENT)
                .orElseThrow(() -> new UnauthorizedException("Student account is unavailable."));
    }
}
