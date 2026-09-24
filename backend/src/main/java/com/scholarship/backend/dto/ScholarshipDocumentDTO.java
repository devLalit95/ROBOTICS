package com.scholarship.backend.dto;

import com.scholarship.backend.entity.ScholarshipDocument;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ScholarshipDocumentDTO {
    
    private Long id;
    private Long scholarshipId;
    private String documentName;
    private String documentType;
    private Boolean required;
    private String description;
    
    public static ScholarshipDocumentDTO fromEntity(ScholarshipDocument document) {
        ScholarshipDocumentDTO dto = new ScholarshipDocumentDTO();
        dto.setId(document.getId());
        dto.setScholarshipId(document.getScholarship() != null ? document.getScholarship().getId() : null);
        dto.setDocumentName(document.getDocumentName());
        dto.setDocumentType(document.getDocumentType());
        dto.setRequired(document.getRequired());
        dto.setDescription(document.getDescription());
        return dto;
    }
}