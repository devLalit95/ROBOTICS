package com.scholarship.backend.repository;

import com.scholarship.backend.entity.EligibilityRule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EligibilityRuleRepository extends JpaRepository<EligibilityRule, Long> {
    
    List<EligibilityRule> findByScholarshipId(Long scholarshipId);
    
    void deleteByScholarshipId(Long scholarshipId);
}