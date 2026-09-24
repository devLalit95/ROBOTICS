package com.scholarship.backend.dto;

import com.scholarship.backend.entity.EligibilityRule;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class EligibilityRuleDTO {
    
    private Long id;
    private Long scholarshipId;
    private String fieldName;
    private String operator;
    private String value;
    private String logicGroup;
    private String description;
    
    public static EligibilityRuleDTO fromEntity(EligibilityRule rule) {
        EligibilityRuleDTO dto = new EligibilityRuleDTO();
        dto.setId(rule.getId());
        dto.setScholarshipId(rule.getScholarship() != null ? rule.getScholarship().getId() : null);
        dto.setFieldName(rule.getFieldName());
        dto.setOperator(rule.getOperator());
        dto.setValue(rule.getValue());
        dto.setLogicGroup(rule.getLogicGroup());
        dto.setDescription(rule.getDescription());
        return dto;
    }
}