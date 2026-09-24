package com.scholarship.backend.service;

import com.scholarship.backend.entity.ErrorLog;
import com.scholarship.backend.repository.ErrorLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class ErrorLogService {
    
    private final ErrorLogRepository errorLogRepository;
    
    public ErrorLog logError(String service, String endpoint, String errorType, 
                             String message, String stackTrace, Long userId, 
                             String ipAddress, String userAgent) {
        ErrorLog errorLog = new ErrorLog();
        errorLog.setService(service);
        errorLog.setEndpoint(endpoint);
        errorLog.setErrorType(errorType);
        errorLog.setMessage(message);
        errorLog.setStackTrace(stackTrace);
        errorLog.setUserId(userId);
        errorLog.setIpAddress(ipAddress);
        errorLog.setUserAgent(userAgent);
        errorLog.setResolved(false);
        
        ErrorLog saved = errorLogRepository.save(errorLog);
        log.error("Error logged: {} - {}", errorType, message);
        return saved;
    }
    
    public List<ErrorLog> getAllErrors() {
        return errorLogRepository.findAll();
    }
    
    public List<ErrorLog> getUnresolvedErrors() {
        return errorLogRepository.findByResolvedFalse();
    }
    
    public List<ErrorLog> getErrorsByService(String service) {
        return errorLogRepository.findByService(service);
    }
    
    public List<ErrorLog> getErrorsByType(String errorType) {
        return errorLogRepository.findByErrorType(errorType);
    }
    
    public List<ErrorLog> getErrorsByDateRange(LocalDateTime start, LocalDateTime end) {
        return errorLogRepository.findByCreatedAtBetween(start, end);
    }
    
    public ErrorLog getErrorById(Long id) {
        return errorLogRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Error log not found with id: " + id));
    }
    
    public ErrorLog markAsResolved(Long id, String resolvedBy) {
        ErrorLog errorLog = getErrorById(id);
        errorLog.setResolved(true);
        errorLog.setResolvedAt(LocalDateTime.now());
        errorLog.setResolvedBy(resolvedBy);
        return errorLogRepository.save(errorLog);
    }
    
    public void deleteErrorLog(Long id) {
        errorLogRepository.deleteById(id);
    }
}