package com.scholarship.backend.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.scholarship.backend.entity.StudentProfile;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StudentProfileDTO {
    
    private Long id;
    private Long userId;
    private String userName;
    private String userEmail;
    
    @JsonFormat(pattern = "yyyy-MM-dd")
    private LocalDate dateOfBirth;
    
    private String gender;
    private String category;
    private String state;
    private String domicile;
    private Boolean disabilityStatus;
    private Double annualFamilyIncome;
    private String fatherName;
    private String motherName;
    private String parentMobile;
    private String address;
    private String city;
    private String pincode;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
    
    private EducationDTO education;
    private FinancialInfoDTO financialInfo;
    
    public static StudentProfileDTO fromEntity(StudentProfile profile) {
        StudentProfileDTO dto = new StudentProfileDTO();
        dto.setId(profile.getId());
        dto.setUserId(profile.getUser() != null ? profile.getUser().getId() : null);
        dto.setUserName(profile.getUser() != null ? profile.getUser().getName() : null);
        dto.setUserEmail(profile.getUser() != null ? profile.getUser().getEmail() : null);
        dto.setDateOfBirth(profile.getDateOfBirth());
        dto.setGender(profile.getGender());
        dto.setCategory(profile.getCategory());
        dto.setState(profile.getState());
        dto.setDomicile(profile.getDomicile());
        dto.setDisabilityStatus(profile.getDisabilityStatus());
        dto.setAnnualFamilyIncome(profile.getAnnualFamilyIncome());
        dto.setFatherName(profile.getFatherName());
        dto.setMotherName(profile.getMotherName());
        dto.setParentMobile(profile.getParentMobile());
        dto.setAddress(profile.getAddress());
        dto.setCity(profile.getCity());
        dto.setPincode(profile.getPincode());
        dto.setCreatedAt(profile.getCreatedAt());
        dto.setUpdatedAt(profile.getUpdatedAt());
        
        if (profile.getEducation() != null) {
            dto.setEducation(EducationDTO.fromEntity(profile.getEducation()));
        }
        
        if (profile.getFinancialInfo() != null) {
            dto.setFinancialInfo(FinancialInfoDTO.fromEntity(profile.getFinancialInfo()));
        }
        
        return dto;
    }
}