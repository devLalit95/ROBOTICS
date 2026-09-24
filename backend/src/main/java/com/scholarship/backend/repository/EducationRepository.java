package com.scholarship.backend.repository;

import com.scholarship.backend.entity.Education;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface EducationRepository extends JpaRepository<Education, Long> {
    
    Optional<Education> findByStudentProfileId(Long studentProfileId);
    
    void deleteByStudentProfileId(Long studentProfileId);
}