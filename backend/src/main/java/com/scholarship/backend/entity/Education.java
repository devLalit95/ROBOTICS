package com.scholarship.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "education")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Education {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "student_profile_id", nullable = false, unique = true)
    private StudentProfile studentProfile;
    
    @Column(name = "course")
    private String course;
    
    @Column(name = "education_level")
    private String educationLevel;
    
    @Column(name = "university")
    private String university;
    
    @Column(name = "academic_year")
    private String year;
    
    @Column(name = "percentage_10th")
    private Double percentage10th;
    
    @Column(name = "percentage_12th")
    private Double percentage12th;
    
    @Column(name = "percentage_graduation")
    private Double percentageGraduation;
    
    @Column(name = "current_cgpa")
    private Double currentCGPA;
    
    @Column(name = "board_10th")
    private String board10th;
    
    @Column(name = "board_12th")
    private String board12th;
    
    @Column(name = "school_10th")
    private String school10th;
    
    @Column(name = "school_12th")
    private String school12th;
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
