package com.scholarship.backend.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.scholarship.backend.entity.Education;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EducationDTO {
    
    private Long id;
    private Long studentProfileId;
    private String course;
    private String educationLevel;
    private String university;
    private String year;
    private Double percentage10th;
    private Double percentage12th;
    private Double percentageGraduation;
    private Double currentCGPA;
    private String board10th;
    private String board12th;
    private String school10th;
    private String school12th;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
    
    public static EducationDTO fromEntity(Education education) {
        EducationDTO dto = new EducationDTO();
        dto.setId(education.getId());
        dto.setStudentProfileId(education.getStudentProfile() != null ? education.getStudentProfile().getId() : null);
        dto.setCourse(education.getCourse());
        dto.setEducationLevel(education.getEducationLevel());
        dto.setUniversity(education.getUniversity());
        dto.setYear(education.getYear());
        dto.setPercentage10th(education.getPercentage10th());
        dto.setPercentage12th(education.getPercentage12th());
        dto.setPercentageGraduation(education.getPercentageGraduation());
        dto.setCurrentCGPA(education.getCurrentCGPA());
        dto.setBoard10th(education.getBoard10th());
        dto.setBoard12th(education.getBoard12th());
        dto.setSchool10th(education.getSchool10th());
        dto.setSchool12th(education.getSchool12th());
        dto.setCreatedAt(education.getCreatedAt());
        dto.setUpdatedAt(education.getUpdatedAt());
        return dto;
    }
}