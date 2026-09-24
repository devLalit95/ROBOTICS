package com.scholarship.backend.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.scholarship.backend.entity.Scholarship;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScholarshipDTO {
    
    private Long id;
    private String name;
    private String description;
    private String provider;
    private String state;
    private String educationLevel;
    
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate applicationStartDate;
    
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate applicationDeadline;
    
    private Double maximumIncome;
    private Double minimumPercentage;
    private String eligibleCategories;
    private String eligibleCourses;
    private String genderRequirement;
    private Boolean disabilityRequirement;
    private String requiredDocuments;
    private String officialSource;
    private String status;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
    
    private List<EligibilityRuleDTO> eligibilityRules;
    private List<ScholarshipDocumentDTO> scholarshipDocuments;
    
    public static ScholarshipDTO fromEntity(Scholarship scholarship) {
        ScholarshipDTO dto = new ScholarshipDTO();
        dto.setId(scholarship.getId());
        dto.setName(scholarship.getName());
        dto.setDescription(scholarship.getDescription());
        dto.setProvider(scholarship.getProvider());
        dto.setState(scholarship.getState());
        dto.setEducationLevel(scholarship.getEducationLevel());
        dto.setApplicationStartDate(scholarship.getApplicationStartDate());
        dto.setApplicationDeadline(scholarship.getApplicationDeadline());
        dto.setMaximumIncome(scholarship.getMaximumIncome());
        dto.setMinimumPercentage(scholarship.getMinimumPercentage());
        dto.setEligibleCategories(scholarship.getEligibleCategories());
        dto.setEligibleCourses(scholarship.getEligibleCourses());
        dto.setGenderRequirement(scholarship.getGenderRequirement());
        dto.setDisabilityRequirement(scholarship.getDisabilityRequirement());
        dto.setRequiredDocuments(scholarship.getRequiredDocuments());
        dto.setOfficialSource(scholarship.getOfficialSource());
        dto.setStatus(scholarship.getStatus());
        dto.setCreatedAt(scholarship.getCreatedAt());
        dto.setUpdatedAt(scholarship.getUpdatedAt());
        
        if (scholarship.getEligibilityRules() != null) {
            dto.setEligibilityRules(
                scholarship.getEligibilityRules().stream()
                    .map(EligibilityRuleDTO::fromEntity)
                    .toList()
            );
        }
        
        if (scholarship.getScholarshipDocuments() != null) {
            dto.setScholarshipDocuments(
                scholarship.getScholarshipDocuments().stream()
                    .map(ScholarshipDocumentDTO::fromEntity)
                    .toList()
            );
        }
        
        return dto;
    }
}