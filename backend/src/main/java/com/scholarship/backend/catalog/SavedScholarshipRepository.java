package com.scholarship.backend.catalog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.UUID;

interface SavedScholarshipRepository extends JpaRepository<SavedScholarship, SavedScholarship.Key> {
    @EntityGraph(attributePaths = {"scholarship", "savedVersion"})
    Page<SavedScholarship> findAllByStudentIdOrderByCreatedAtDescScholarshipIdAsc(Long studentId, Pageable pageable);

    boolean existsByStudentEmailAndScholarshipId(String email, UUID scholarshipId);

    @Modifying
    @Query("delete from SavedScholarship b where b.student.id = :studentId and b.scholarship.id = :scholarshipId")
    void remove(Long studentId, UUID scholarshipId);
}
