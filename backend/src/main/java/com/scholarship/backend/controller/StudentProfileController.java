package com.scholarship.backend.controller;

import com.scholarship.backend.dto.StudentProfileDTO;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.exception.UnauthorizedException;
import com.scholarship.backend.repository.UserRepository;
import com.scholarship.backend.service.StudentProfileService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
public class StudentProfileController {

    private final StudentProfileService studentProfileService;
    private final UserRepository users;

    @GetMapping("/me")
    public ResponseEntity<StudentProfileDTO> getCurrentStudentProfile(
            Principal principal) {
        Long userId = studentId(principal);
        return ResponseEntity.ok(studentProfileService.getStudentProfileByUserId(userId));
    }

    @PostMapping("/me")
    public ResponseEntity<StudentProfileDTO> createStudentProfile(
            Principal principal,
            @Valid @RequestBody StudentProfileDTO profileDTO) {
        Long userId = studentId(principal);
        StudentProfileDTO created = studentProfileService.createStudentProfile(userId, profileDTO);
        return ResponseEntity.ok(created);
    }

    @PutMapping("/me")
    public ResponseEntity<StudentProfileDTO> updateStudentProfile(
            Principal principal,
            @Valid @RequestBody StudentProfileDTO profileDTO) {
        Long userId = studentId(principal);
        StudentProfileDTO updated = studentProfileService.updateStudentProfile(userId, profileDTO);
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/me")
    public ResponseEntity<Map<String, String>> deleteStudentProfile(
            Principal principal) {
        Long userId = studentId(principal);
        studentProfileService.deleteStudentProfile(userId);
        return ResponseEntity.ok(Map.of("message", "Student profile deleted successfully"));
    }

    @GetMapping("/me/completion")
    public ResponseEntity<Map<String, Object>> getProfileCompletion(
            Principal principal) {
        Long userId = studentId(principal);
        int completionPercentage = studentProfileService.calculateProfileCompletion(userId);
        return ResponseEntity.ok(Map.of(
                "completionPercentage", completionPercentage,
                "hasProfile", studentProfileService.hasStudentProfile(userId)
        ));
    }

    private Long studentId(Principal principal) {
        return users.findByEmail(principal.getName())
                .filter(user -> user.isEnabled() && user.getRole() == User.Role.STUDENT)
                .orElseThrow(() -> new UnauthorizedException("Student account is unavailable."))
                .getId();
    }
}
