package com.scholarship.backend.controller;

import com.scholarship.backend.dto.ScholarshipCreateDTO;
import com.scholarship.backend.dto.ScholarshipDTO;
import com.scholarship.backend.service.ScholarshipService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/scholarships")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class ScholarshipController {

    private final ScholarshipService scholarshipService;

    @GetMapping
    public ResponseEntity<List<ScholarshipDTO>> getAllScholarships() {
        return ResponseEntity.ok(scholarshipService.getAllScholarships());
    }

    @GetMapping("/active")
    public ResponseEntity<List<ScholarshipDTO>> getActiveScholarships() {
        return ResponseEntity.ok(scholarshipService.getActiveScholarships());
    }

    @GetMapping("/search")
    public ResponseEntity<List<ScholarshipDTO>> searchScholarships(
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String educationLevel,
            @RequestParam(required = false) String provider) {
        return ResponseEntity.ok(scholarshipService.searchScholarships(state, educationLevel, provider));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ScholarshipDTO> getScholarshipById(@PathVariable Long id) {
        return ResponseEntity.ok(scholarshipService.getScholarshipById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ScholarshipDTO> createScholarship(@Valid @RequestBody ScholarshipCreateDTO dto) {
        ScholarshipDTO created = scholarshipService.createScholarship(dto);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ScholarshipDTO> updateScholarship(
            @PathVariable Long id,
            @Valid @RequestBody ScholarshipCreateDTO dto) {
        ScholarshipDTO updated = scholarshipService.updateScholarship(id, dto);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteScholarship(@PathVariable Long id) {
        scholarshipService.deleteScholarship(id);
        return ResponseEntity.ok(Map.of("message", "Scholarship deleted successfully"));
    }
}