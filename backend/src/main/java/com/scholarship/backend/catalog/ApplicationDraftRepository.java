package com.scholarship.backend.catalog;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

interface ApplicationDraftRepository extends JpaRepository<ApplicationDraft, UUID> {
    boolean existsByStudentEmailAndPolicyId(String email, UUID policyId);

    @EntityGraph(attributePaths = {"policy", "policy.scholarship", "checklist"})
    List<ApplicationDraft> findAllByStudentIdOrderByUpdatedAtDescIdAsc(Long studentId);

    @EntityGraph(attributePaths = {"policy", "policy.scholarship", "checklist"})
    Optional<ApplicationDraft> findByIdAndStudentId(UUID id, Long studentId);

    Optional<ApplicationDraft> findByStudentIdAndPolicyIdAndApplicationType(
            Long studentId, UUID policyId, StudentEligibilityService.ApplicationType applicationType);

    @Query("select d.policy.id from ApplicationDraft d where d.id = :id and d.student.id = :studentId")
    Optional<UUID> ownedPolicyId(UUID id, Long studentId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from ApplicationDraft d where d.id = :id and d.student.id = :studentId")
    Optional<ApplicationDraft> lockOwned(UUID id, Long studentId);
}
