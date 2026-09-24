package com.scholarship.backend.repository;

import com.scholarship.backend.entity.FinancialInfo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface FinancialInfoRepository extends JpaRepository<FinancialInfo, Long> {
    
    Optional<FinancialInfo> findByStudentProfileId(Long studentProfileId);
    
    void deleteByStudentProfileId(Long studentProfileId);
}