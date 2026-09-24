package com.scholarship.backend.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@Service
@RequiredArgsConstructor
@Slf4j
public class MonitoringService {
    
    private final ErrorLogService errorLogService;
    
    // Simple in-memory metrics for demonstration
    private final AtomicLong totalRequests = new AtomicLong(0);
    private final AtomicLong successfulRequests = new AtomicLong(0);
    private final AtomicLong failedRequests = new AtomicLong(0);
    private final Map<String, AtomicLong> endpointMetrics = new HashMap<>();
    
    public void recordRequest(String endpoint) {
        totalRequests.incrementAndGet();
        endpointMetrics.computeIfAbsent(endpoint, k -> new AtomicLong(0)).incrementAndGet();
    }
    
    public void recordSuccess(String endpoint) {
        successfulRequests.incrementAndGet();
    }
    
    public void recordFailure(String endpoint) {
        failedRequests.incrementAndGet();
    }
    
    public Map<String, Object> getMetrics() {
        Map<String, Object> metrics = new HashMap<>();
        metrics.put("totalRequests", totalRequests.get());
        metrics.put("successfulRequests", successfulRequests.get());
        metrics.put("failedRequests", failedRequests.get());
        metrics.put("successRate", calculateSuccessRate());
        metrics.put("endpointMetrics", getEndpointMetrics());
        metrics.put("unresolvedErrors", errorLogService.getUnresolvedErrors().size());
        metrics.put("timestamp", LocalDateTime.now());
        
        return metrics;
    }
    
    private double calculateSuccessRate() {
        long total = totalRequests.get();
        if (total == 0) return 0.0;
        return (double) successfulRequests.get() / total * 100;
    }
    
    private Map<String, Long> getEndpointMetrics() {
        Map<String, Long> metrics = new HashMap<>();
        endpointMetrics.forEach((endpoint, counter) -> {
            metrics.put(endpoint, counter.get());
        });
        return metrics;
    }
    
    public Map<String, Object> getSystemHealth() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("timestamp", LocalDateTime.now());
        health.put("database", checkDatabaseHealth());
        health.put("memory", getMemoryHealth());
        
        return health;
    }
    
    private Map<String, Object> checkDatabaseHealth() {
        Map<String, Object> dbHealth = new HashMap<>();
        try {
            // Try to count error logs to check DB connection
            long count = errorLogService.getAllErrors().size();
            dbHealth.put("status", "UP");
            dbHealth.put("records", count);
        } catch (Exception e) {
            dbHealth.put("status", "DOWN");
            dbHealth.put("error", e.getMessage());
        }
        return dbHealth;
    }
    
    private Map<String, Object> getMemoryHealth() {
        Runtime runtime = Runtime.getRuntime();
        Map<String, Object> memory = new HashMap<>();
        
        long totalMemory = runtime.totalMemory();
        long freeMemory = runtime.freeMemory();
        long usedMemory = totalMemory - freeMemory;
        long maxMemory = runtime.maxMemory();
        
        memory.put("totalMemory", totalMemory / (1024 * 1024) + " MB");
        memory.put("usedMemory", usedMemory / (1024 * 1024) + " MB");
        memory.put("freeMemory", freeMemory / (1024 * 1024) + " MB");
        memory.put("maxMemory", maxMemory / (1024 * 1024) + " MB");
        memory.put("memoryUsagePercentage", (double) usedMemory / maxMemory * 100);
        
        return memory;
    }
}