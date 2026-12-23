package com.scholarship.backend.catalog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

interface CatalogVersionRepository extends JpaRepository<CatalogVersion, UUID> {
    interface ParentId {
        UUID getScholarshipId();
    }

    @Query("select v.scholarship.id as scholarshipId from CatalogVersion v where v.id = :id")
    Optional<ParentId> parentId(UUID id);

    Optional<CatalogVersion> findByScholarshipIdAndStatus(UUID id, CatalogVersion.Status status);

    List<CatalogVersion> findAllByScholarshipIdInAndStatus(List<UUID> ids, CatalogVersion.Status status);

    @EntityGraph(attributePaths = "scholarship")
    List<CatalogVersion> findAllByStatus(CatalogVersion.Status status);

    Optional<CatalogVersion> findByIdAndStatus(UUID id, CatalogVersion.Status status);

    long countByStatus(CatalogVersion.Status status);

    @Query("select coalesce(max(v.revision), 0) from CatalogVersion v where v.scholarship.id = :id and v.draft.academicYear = :year")
    int latestRevision(UUID id, String year);

    @Query("""
            select v from CatalogVersion v
            where (:status is null or v.status = :status)
              and (lower(v.draft.title) like :pattern escape '!' or lower(v.draft.provider) like :pattern escape '!'
                   or lower(coalesce(v.draft.summary, '')) like :pattern escape '!')
            """)
    Page<CatalogVersion> search(CatalogVersion.Status status, String pattern, Pageable page);
}
