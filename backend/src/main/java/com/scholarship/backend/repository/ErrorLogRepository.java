package com.scholarship.backend.repository;

import com.scholarship.backend.entity.ErrorLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ErrorLogRepository extends JpaRepository<ErrorLog, Long> {
    
    List<ErrorLog> findByService(String service);
    
    List<ErrorLog> findByErrorType(String errorType);
    
    List<ErrorLog> findByResolvedFalse();
    
    List<ErrorLog> findByCreatedAtBetween(LocalDateTime start, LocalDateTime end);
    
    List<ErrorLog> findByUserId(Long userId);
}