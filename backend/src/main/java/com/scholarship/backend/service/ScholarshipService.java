package com.scholarship.backend.service;

import com.scholarship.backend.dto.EligibilityRuleDTO;
import com.scholarship.backend.dto.ScholarshipCreateDTO;
import com.scholarship.backend.dto.ScholarshipDTO;
import com.scholarship.backend.dto.ScholarshipDocumentDTO;
import com.scholarship.backend.entity.EligibilityRule;
import com.scholarship.backend.entity.Scholarship;
import com.scholarship.backend.entity.ScholarshipDocument;
import com.scholarship.backend.exception.ResourceNotFoundException;
import com.scholarship.backend.repository.EligibilityRuleRepository;
import com.scholarship.backend.repository.ScholarshipDocumentRepository;
import com.scholarship.backend.repository.ScholarshipRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ScholarshipService {

    private final ScholarshipRepository scholarshipRepository;
    private final EligibilityRuleRepository eligibilityRuleRepository;
    private final ScholarshipDocumentRepository scholarshipDocumentRepository;

    public List<ScholarshipDTO> getAllScholarships() {
        return scholarshipRepository.findAll().stream()
                .map(ScholarshipDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public List<ScholarshipDTO> getActiveScholarships() {
        return scholarshipRepository.findActiveScholarships(LocalDate.now()).stream()
                .map(ScholarshipDTO::fromEntity)
                .collect(Collectors.toList());
    }

    public ScholarshipDTO getScholarshipById(Long id) {
        Scholarship scholarship = scholarshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scholarship", "id", String.valueOf(id)));
        return ScholarshipDTO.fromEntity(scholarship);
    }

    @Transactional
    public ScholarshipDTO createScholarship(ScholarshipCreateDTO dto) {
        Scholarship scholarship = Scholarship.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .provider(dto.getProvider())
                .state(dto.getState())
                .educationLevel(dto.getEducationLevel())
                .applicationStartDate(dto.getApplicationStartDate())
                .applicationDeadline(dto.getApplicationDeadline())
                .maximumIncome(dto.getMaximumIncome())
                .minimumPercentage(dto.getMinimumPercentage())
                .eligibleCategories(dto.getEligibleCategories())
                .eligibleCourses(dto.getEligibleCourses())
                .genderRequirement(dto.getGenderRequirement())
                .disabilityRequirement(dto.getDisabilityRequirement())
                .requiredDocuments(dto.getRequiredDocuments())
                .officialSource(dto.getOfficialSource())
                .status(dto.getStatus() != null ? dto.getStatus() : "ACTIVE")
                .build();

        Scholarship savedScholarship = scholarshipRepository.save(scholarship);

        // Save eligibility rules
        if (dto.getEligibilityRules() != null && !dto.getEligibilityRules().isEmpty()) {
            List<EligibilityRule> rules = dto.getEligibilityRules().stream()
                    .map(ruleDTO -> EligibilityRule.builder()
                            .scholarship(savedScholarship)
                            .fieldName(ruleDTO.getFieldName())
                            .operator(ruleDTO.getOperator())
                            .value(ruleDTO.getValue())
                            .logicGroup(ruleDTO.getLogicGroup())
                            .description(ruleDTO.getDescription())
                            .build())
                    .collect(Collectors.toList());
            eligibilityRuleRepository.saveAll(rules);
        }

        // Save scholarship documents
        if (dto.getScholarshipDocuments() != null && !dto.getScholarshipDocuments().isEmpty()) {
            List<ScholarshipDocument> documents = dto.getScholarshipDocuments().stream()
                    .map(docDTO -> ScholarshipDocument.builder()
                            .scholarship(savedScholarship)
                            .documentName(docDTO.getDocumentName())
                            .documentType(docDTO.getDocumentType())
                            .required(docDTO.getRequired() != null ? docDTO.getRequired() : true)
                            .description(docDTO.getDescription())
                            .build())
                    .collect(Collectors.toList());
            scholarshipDocumentRepository.saveAll(documents);
        }

        return ScholarshipDTO.fromEntity(savedScholarship);
    }

    @Transactional
    public ScholarshipDTO updateScholarship(Long id, ScholarshipCreateDTO dto) {
        Scholarship scholarship = scholarshipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Scholarship", "id", String.valueOf(id)));

        // Update fields
        scholarship.setName(dto.getName());
        scholarship.setDescription(dto.getDescription());
        scholarship.setProvider(dto.getProvider());
        scholarship.setState(dto.getState());
        scholarship.setEducationLevel(dto.getEducationLevel());
        scholarship.setApplicationStartDate(dto.getApplicationStartDate());
        scholarship.setApplicationDeadline(dto.getApplicationDeadline());
        scholarship.setMaximumIncome(dto.getMaximumIncome());
        scholarship.setMinimumPercentage(dto.getMinimumPercentage());
        scholarship.setEligibleCategories(dto.getEligibleCategories());
        scholarship.setEligibleCourses(dto.getEligibleCourses());
        scholarship.setGenderRequirement(dto.getGenderRequirement());
        scholarship.setDisabilityRequirement(dto.getDisabilityRequirement());
        scholarship.setRequiredDocuments(dto.getRequiredDocuments());
        scholarship.setOfficialSource(dto.getOfficialSource());
        scholarship.setStatus(dto.getStatus());

        Scholarship updatedScholarship = scholarshipRepository.save(scholarship);

        // Update eligibility rules - delete existing and add new
        eligibilityRuleRepository.deleteByScholarshipId(id);
        if (dto.getEligibilityRules() != null && !dto.getEligibilityRules().isEmpty()) {
            List<EligibilityRule> rules = dto.getEligibilityRules().stream()
                    .map(ruleDTO -> EligibilityRule.builder()
                            .scholarship(updatedScholarship)
                            .fieldName(ruleDTO.getFieldName())
                            .operator(ruleDTO.getOperator())
                            .value(ruleDTO.getValue())
                            .logicGroup(ruleDTO.getLogicGroup())
                            .description(ruleDTO.getDescription())
                            .build())
                    .collect(Collectors.toList());
            eligibilityRuleRepository.saveAll(rules);
        }

        // Update scholarship documents - delete existing and add new
        scholarshipDocumentRepository.deleteByScholarshipId(id);
        if (dto.getScholarshipDocuments() != null && !dto.getScholarshipDocuments().isEmpty()) {
            List<ScholarshipDocument> documents = dto.getScholarshipDocuments().stream()
                    .map(docDTO -> ScholarshipDocument.builder()
                            .scholarship(updatedScholarship)
                            .documentName(docDTO.getDocumentName())
                            .documentType(docDTO.getDocumentType())
                            .required(docDTO.getRequired() != null ? docDTO.getRequired() : true)
                            .description(docDTO.getDescription())
                            .build())
                    .collect(Collectors.toList());
            scholarshipDocumentRepository.saveAll(documents);
        }

        return ScholarshipDTO.fromEntity(updatedScholarship);
    }

    @Transactional
    public void deleteScholarship(Long id) {
        if (!scholarshipRepository.existsById(id)) {
            throw new ResourceNotFoundException("Scholarship", "id", String.valueOf(id));
        }
        scholarshipRepository.deleteById(id);
    }

    public List<ScholarshipDTO> searchScholarships(String state, String educationLevel, String provider) {
        List<Scholarship> scholarships;
        
        if (state != null && educationLevel != null && provider != null) {
            scholarships = scholarshipRepository.findByStateAndEducationLevelAndProvider(state, educationLevel, provider);
        } else if (state != null && educationLevel != null) {
            scholarships = scholarshipRepository.findByStateAndEducationLevel(state, educationLevel);
        } else if (state != null) {
            scholarships = scholarshipRepository.findByState(state);
        } else if (educationLevel != null) {
            scholarships = scholarshipRepository.findByEducationLevel(educationLevel);
        } else if (provider != null) {
            scholarships = scholarshipRepository.findByProviderContainingIgnoreCase(provider);
        } else {
            scholarships = scholarshipRepository.findAll();
        }
        
        return scholarships.stream()
                .map(ScholarshipDTO::fromEntity)
                .collect(Collectors.toList());
    }
}