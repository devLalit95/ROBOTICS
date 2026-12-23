package com.scholarship.backend.catalog;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;
import java.util.UUID;

interface CatalogScholarshipRepository extends JpaRepository<CatalogScholarship, UUID> {
    boolean existsBySlug(String slug);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from CatalogScholarship s where s.id = :id")
    Optional<CatalogScholarship> lockById(UUID id);
}
