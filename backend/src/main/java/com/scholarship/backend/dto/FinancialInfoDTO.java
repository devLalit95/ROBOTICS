package com.scholarship.backend.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.scholarship.backend.entity.FinancialInfo;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class FinancialInfoDTO {
    
    private Long id;
    private Long studentProfileId;
    private Double annualIncome;
    private String incomeSource;
    private String bankName;
    private String accountNumber;
    private String ifscCode;
    private String accountHolderName;
    private String panNumber;
    private String aadharNumber;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdAt;
    
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedAt;
    
    public static FinancialInfoDTO fromEntity(FinancialInfo financialInfo) {
        FinancialInfoDTO dto = new FinancialInfoDTO();
        dto.setId(financialInfo.getId());
        dto.setStudentProfileId(financialInfo.getStudentProfile() != null ? financialInfo.getStudentProfile().getId() : null);
        dto.setAnnualIncome(financialInfo.getAnnualIncome());
        dto.setIncomeSource(financialInfo.getIncomeSource());
        dto.setBankName(financialInfo.getBankName());
        dto.setAccountNumber(financialInfo.getAccountNumber());
        dto.setIfscCode(financialInfo.getIfscCode());
        dto.setAccountHolderName(financialInfo.getAccountHolderName());
        dto.setPanNumber(financialInfo.getPanNumber());
        dto.setAadharNumber(financialInfo.getAadharNumber());
        dto.setCreatedAt(financialInfo.getCreatedAt());
        dto.setUpdatedAt(financialInfo.getUpdatedAt());
        return dto;
    }
}