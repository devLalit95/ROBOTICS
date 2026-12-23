package com.scholarship.backend.catalog;

import com.scholarship.backend.audit.AuditService;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
class AdminOverviewController {
    record IngestionErrorView(UUID documentId, UUID versionId, String displayName,
                              String indexError, Instant createdAt) {}

    record Overview(long publishedVersions, long draftVersions, long failedDocuments,
                    long studentCount, long applicationDraftCount,
                    List<IngestionErrorView> ingestionErrors,
                    List<AuditService.AuditEventView> recentAuditEvents) {}

    private final CatalogVersionRepository versions;
    private final GuidelineDocumentRepository documents;
    private final UserRepository users;
    private final ApplicationDraftRepository applications;
    private final AuditService audit;

    @GetMapping("/overview")
    @Transactional(readOnly = true)
    Overview overview() {
        var errors = documents.findTop10ByIndexStatusOrderByCreatedAtDescIdDesc(GuidelineDocument.IndexStatus.FAILED)
                .stream()
                .map(doc -> new IngestionErrorView(
                        doc.getId(),
                        doc.getVersion().getId(),
                        doc.getDisplayName(),
                        doc.getIndexError(),
                        doc.getCreatedAt()))
                .toList();
        return new Overview(
                versions.countByStatus(CatalogVersion.Status.PUBLISHED),
                versions.countByStatus(CatalogVersion.Status.DRAFT),
                documents.countByIndexStatus(GuidelineDocument.IndexStatus.FAILED),
                users.countByRole(User.Role.STUDENT),
                applications.count(),
                errors,
                audit.recent());
    }
}
