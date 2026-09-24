package com.scholarship.backend.controller;

import com.scholarship.backend.dto.StudentProfileDTO;
import com.scholarship.backend.service.StudentProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class StudentProfileController {

    private final StudentProfileService studentProfileService;

    @GetMapping("/me")
    public ResponseEntity<StudentProfileDTO> getCurrentStudentProfile(
            @AuthenticationPrincipal UserDetails userDetails) {
        // In a real implementation, you would get the user ID from the JWT token
        // For now, we'll assume it's passed in the request or use a default
        Long userId = 1L; // This should be extracted from the JWT token
        return ResponseEntity.ok(studentProfileService.getStudentProfileByUserId(userId));
    }

    @PostMapping("/me")
    public ResponseEntity<StudentProfileDTO> createStudentProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody StudentProfileDTO profileDTO) {
        Long userId = 1L; // This should be extracted from the JWT token
        StudentProfileDTO created = studentProfileService.createStudentProfile(userId, profileDTO);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/me")
    public ResponseEntity<StudentProfileDTO> updateStudentProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody StudentProfileDTO profileDTO) {
        Long userId = 1L; // This should be extracted from the JWT token
        StudentProfileDTO updated = studentProfileService.updateStudentProfile(userId, profileDTO);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/me")
    public ResponseEntity<Map<String, String>> deleteStudentProfile(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = 1L; // This should be extracted from the JWT token
        studentProfileService.deleteStudentProfile(userId);
        return ResponseEntity.ok(Map.of("message", "Student profile deleted successfully"));
    }

    @GetMapping("/me/completion")
    public ResponseEntity<Map<String, Object>> getProfileCompletion(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = 1L; // This should be extracted from the JWT token
        int completionPercentage = studentProfileService.calculateProfileCompletion(userId);
        return ResponseEntity.ok(Map.of(
                "completionPercentage", completionPercentage,
                "hasProfile", studentProfileService.hasStudentProfile(userId)
        ));
    }
}