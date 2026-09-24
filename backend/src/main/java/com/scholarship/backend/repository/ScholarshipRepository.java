package com.scholarship.backend.repository;

import com.scholarship.backend.entity.Scholarship;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ScholarshipRepository extends JpaRepository<Scholarship, Long> {
    
    List<Scholarship> findByStatus(String status);
    
    List<Scholarship> findByState(String state);
    
    List<Scholarship> findByEducationLevel(String educationLevel);
    
    List<Scholarship> findByStateAndEducationLevel(String state, String educationLevel);
    
    List<Scholarship> findByStateAndEducationLevelAndProvider(String state, String educationLevel, String provider);
    
    @Query("SELECT s FROM Scholarship s WHERE s.applicationDeadline >= :startDate AND s.applicationDeadline <= :endDate")
    List<Scholarship> findByApplicationDeadlineBetween(@Param("startDate") LocalDate startDate, @Param("endDate") LocalDate endDate);
    
    @Query("SELECT s FROM Scholarship s WHERE s.applicationDeadline >= :today AND s.status = 'ACTIVE'")
    List<Scholarship> findActiveScholarships(@Param("today") LocalDate today);
    
    @Query("SELECT s FROM Scholarship s WHERE s.applicationDeadline < :today AND s.status = 'ACTIVE'")
    List<Scholarship> findExpiredScholarships(@Param("today") LocalDate today);
    
    List<Scholarship> findByProviderContainingIgnoreCase(String provider);
    
    List<Scholarship> findByNameContainingIgnoreCase(String name);
}