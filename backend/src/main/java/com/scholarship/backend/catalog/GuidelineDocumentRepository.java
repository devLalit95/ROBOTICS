package com.scholarship.backend.catalog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

interface GuidelineDocumentRepository extends JpaRepository<GuidelineDocument, UUID> {
    List<GuidelineDocument> findAllByVersionIdOrderByCreatedAtAscIdAsc(UUID versionId);

    List<GuidelineDocument> findAllByVersionIdAndIndexStatusOrderByCreatedAtAscIdAsc(
            UUID versionId, GuidelineDocument.IndexStatus indexStatus);

    long countByIndexStatus(GuidelineDocument.IndexStatus indexStatus);

    List<GuidelineDocument> findTop10ByIndexStatusOrderByCreatedAtDescIdDesc(
            GuidelineDocument.IndexStatus indexStatus);

    Optional<GuidelineDocument> findByVersionIdAndSha256(UUID versionId, String sha256);

    boolean existsByStorageKey(UUID storageKey);

    @Query("select d.version.scholarship.id from GuidelineDocument d where d.id = :id")
    Optional<UUID> scholarshipId(UUID id);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update GuidelineDocument d
            set d.indexStatus = :processing, d.indexError = null
            where d.id = :id and d.indexStatus in :allowed
            """)
    int claimForIndexing(UUID id, GuidelineDocument.IndexStatus processing,
                         Collection<GuidelineDocument.IndexStatus> allowed);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
            update GuidelineDocument d
            set d.indexStatus = :failed, d.indexError = :message
            where d.indexStatus = :processing
            """)
    int failStaleProcessing(GuidelineDocument.IndexStatus processing,
                            GuidelineDocument.IndexStatus failed,
                            String message);
}
