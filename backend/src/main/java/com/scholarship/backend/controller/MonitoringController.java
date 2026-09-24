package com.scholarship.backend.controller;

import com.scholarship.backend.entity.ErrorLog;
import com.scholarship.backend.service.ErrorLogService;
import com.scholarship.backend.service.MonitoringService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class MonitoringController {
    
    private final MonitoringService monitoringService;
    private final ErrorLogService errorLogService;
    
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        return ResponseEntity.ok(monitoringService.getSystemHealth());
    }
    
    @GetMapping("/metrics")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> getMetrics() {
        return ResponseEntity.ok(monitoringService.getMetrics());
    }
    
    @GetMapping("/errors")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ErrorLog>> getAllErrors() {
        return ResponseEntity.ok(errorLogService.getAllErrors());
    }
    
    @GetMapping("/errors/unresolved")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<ErrorLog>> getUnresolvedErrors() {
        return ResponseEntity.ok(errorLogService.getUnresolvedErrors());
    }
    
    @GetMapping("/errors/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ErrorLog> getErrorById(@PathVariable Long id) {
        return ResponseEntity.ok(errorLogService.getErrorById(id));
    }
    
    @PutMapping("/errors/{id}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ErrorLog> markErrorAsResolved(@PathVariable Long id, @RequestParam String resolvedBy) {
        return ResponseEntity.ok(errorLogService.markAsResolved(id, resolvedBy));
    }
    
    @DeleteMapping("/errors/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteErrorLog(@PathVariable Long id) {
        errorLogService.deleteErrorLog(id);
        return ResponseEntity.noContent().build();
    }
}