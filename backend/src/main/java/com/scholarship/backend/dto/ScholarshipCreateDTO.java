package com.scholarship.backend.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScholarshipCreateDTO {
    
    @NotBlank(message = "Scholarship name is required")
    private String name;
    
    private String description;
    
    @NotBlank(message = "Provider is required")
    private String provider;
    
    private String state;
    
    private String educationLevel;
    
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate applicationStartDate;
    
    @JsonFormat(pattern = "yyyy-MM-dd")
    @NotNull(message = "Application deadline is required")
    private LocalDate applicationDeadline;
    
    private Double maximumIncome;
    
    private Double minimumPercentage;
    
    private String eligibleCategories;
    
    private String eligibleCourses;
    
    private String genderRequirement;
    
    private Boolean disabilityRequirement;
    
    private String requiredDocuments;
    
    private String officialSource;
    
    private String status = "ACTIVE";
    
    private List<EligibilityRuleDTO> eligibilityRules;
    
    private List<ScholarshipDocumentDTO> scholarshipDocuments;
}