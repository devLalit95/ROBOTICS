package com.scholarship.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "scholarships")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Scholarship {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "name", nullable = false)
    private String name;
    
    @Column(name = "description", columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "provider", nullable = false)
    private String provider;
    
    @Column(name = "state")
    private String state;
    
    @Column(name = "education_level")
    private String educationLevel;
    
    @Column(name = "application_start_date")
    private LocalDate applicationStartDate;
    
    @Column(name = "application_deadline")
    private LocalDate applicationDeadline;
    
    @Column(name = "maximum_income")
    private Double maximumIncome;
    
    @Column(name = "minimum_percentage")
    private Double minimumPercentage;
    
    @Column(name = "eligible_categories", columnDefinition = "TEXT")
    private String eligibleCategories;
    
    @Column(name = "eligible_courses", columnDefinition = "TEXT")
    private String eligibleCourses;
    
    @Column(name = "gender_requirement")
    private String genderRequirement;
    
    @Column(name = "disability_requirement")
    private Boolean disabilityRequirement;
    
    @Column(name = "required_documents", columnDefinition = "TEXT")
    private String requiredDocuments;
    
    @Column(name = "official_source")
    private String officialSource;
    
    @Column(name = "status", nullable = false)
    @Builder.Default
    private String status = "ACTIVE";
    
    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @OneToMany(mappedBy = "scholarship", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<EligibilityRule> eligibilityRules;
    
    @OneToMany(mappedBy = "scholarship", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ScholarshipDocument> scholarshipDocuments;
}