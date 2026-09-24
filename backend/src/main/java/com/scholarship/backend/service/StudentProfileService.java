package com.scholarship.backend.service;

import com.scholarship.backend.dto.EducationDTO;
import com.scholarship.backend.dto.FinancialInfoDTO;
import com.scholarship.backend.dto.StudentProfileDTO;
import com.scholarship.backend.entity.Education;
import com.scholarship.backend.entity.FinancialInfo;
import com.scholarship.backend.entity.StudentProfile;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.exception.ResourceNotFoundException;
import com.scholarship.backend.repository.EducationRepository;
import com.scholarship.backend.repository.FinancialInfoRepository;
import com.scholarship.backend.repository.StudentProfileRepository;
import com.scholarship.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class StudentProfileService {

    private final StudentProfileRepository studentProfileRepository;
    private final EducationRepository educationRepository;
    private final FinancialInfoRepository financialInfoRepository;
    private final UserRepository userRepository;

    public StudentProfileDTO getStudentProfileByUserId(Long userId) {
        StudentProfile profile = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student Profile", "userId", String.valueOf(userId)));
        return StudentProfileDTO.fromEntity(profile);
    }

    @Transactional
    public StudentProfileDTO createStudentProfile(Long userId, StudentProfileDTO profileDTO) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(userId)));

        StudentProfile profile = StudentProfile.builder()
                .user(user)
                .dateOfBirth(profileDTO.getDateOfBirth())
                .gender(profileDTO.getGender())
                .category(profileDTO.getCategory())
                .state(profileDTO.getState())
                .domicile(profileDTO.getDomicile())
                .disabilityStatus(profileDTO.getDisabilityStatus())
                .annualFamilyIncome(profileDTO.getAnnualFamilyIncome())
                .fatherName(profileDTO.getFatherName())
                .motherName(profileDTO.getMotherName())
                .parentMobile(profileDTO.getParentMobile())
                .address(profileDTO.getAddress())
                .city(profileDTO.getCity())
                .pincode(profileDTO.getPincode())
                .build();

        StudentProfile savedProfile = studentProfileRepository.save(profile);

        // Create education if provided
        if (profileDTO.getEducation() != null) {
            Education education = Education.builder()
                    .studentProfile(savedProfile)
                    .course(profileDTO.getEducation().getCourse())
                    .educationLevel(profileDTO.getEducation().getEducationLevel())
                    .university(profileDTO.getEducation().getUniversity())
                    .year(profileDTO.getEducation().getYear())
                    .percentage10th(profileDTO.getEducation().getPercentage10th())
                    .percentage12th(profileDTO.getEducation().getPercentage12th())
                    .percentageGraduation(profileDTO.getEducation().getPercentageGraduation())
                    .currentCGPA(profileDTO.getEducation().getCurrentCGPA())
                    .board10th(profileDTO.getEducation().getBoard10th())
                    .board12th(profileDTO.getEducation().getBoard12th())
                    .school10th(profileDTO.getEducation().getSchool10th())
                    .school12th(profileDTO.getEducation().getSchool12th())
                    .build();
            educationRepository.save(education);
        }

        // Create financial info if provided
        if (profileDTO.getFinancialInfo() != null) {
            FinancialInfo financialInfo = FinancialInfo.builder()
                    .studentProfile(savedProfile)
                    .annualIncome(profileDTO.getFinancialInfo().getAnnualIncome())
                    .incomeSource(profileDTO.getFinancialInfo().getIncomeSource())
                    .bankName(profileDTO.getFinancialInfo().getBankName())
                    .accountNumber(profileDTO.getFinancialInfo().getAccountNumber())
                    .ifscCode(profileDTO.getFinancialInfo().getIfscCode())
                    .accountHolderName(profileDTO.getFinancialInfo().getAccountHolderName())
                    .panNumber(profileDTO.getFinancialInfo().getPanNumber())
                    .aadharNumber(profileDTO.getFinancialInfo().getAadharNumber())
                    .build();
            financialInfoRepository.save(financialInfo);
        }

        return StudentProfileDTO.fromEntity(savedProfile);
    }

    @Transactional
    public StudentProfileDTO updateStudentProfile(Long userId, StudentProfileDTO profileDTO) {
        StudentProfile profile = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student Profile", "userId", String.valueOf(userId)));

        // Update profile fields
        if (profileDTO.getDateOfBirth() != null) profile.setDateOfBirth(profileDTO.getDateOfBirth());
        if (profileDTO.getGender() != null) profile.setGender(profileDTO.getGender());
        if (profileDTO.getCategory() != null) profile.setCategory(profileDTO.getCategory());
        if (profileDTO.getState() != null) profile.setState(profileDTO.getState());
        if (profileDTO.getDomicile() != null) profile.setDomicile(profileDTO.getDomicile());
        if (profileDTO.getDisabilityStatus() != null) profile.setDisabilityStatus(profileDTO.getDisabilityStatus());
        if (profileDTO.getAnnualFamilyIncome() != null) profile.setAnnualFamilyIncome(profileDTO.getAnnualFamilyIncome());
        if (profileDTO.getFatherName() != null) profile.setFatherName(profileDTO.getFatherName());
        if (profileDTO.getMotherName() != null) profile.setMotherName(profileDTO.getMotherName());
        if (profileDTO.getParentMobile() != null) profile.setParentMobile(profileDTO.getParentMobile());
        if (profileDTO.getAddress() != null) profile.setAddress(profileDTO.getAddress());
        if (profileDTO.getCity() != null) profile.setCity(profileDTO.getCity());
        if (profileDTO.getPincode() != null) profile.setPincode(profileDTO.getPincode());

        StudentProfile updatedProfile = studentProfileRepository.save(profile);

        // Update education if provided
        if (profileDTO.getEducation() != null) {
            Education education = educationRepository.findByStudentProfileId(profile.getId())
                    .orElseGet(() -> Education.builder().studentProfile(profile).build());

            education.setCourse(profileDTO.getEducation().getCourse());
            education.setEducationLevel(profileDTO.getEducation().getEducationLevel());
            education.setUniversity(profileDTO.getEducation().getUniversity());
            education.setYear(profileDTO.getEducation().getYear());
            education.setPercentage10th(profileDTO.getEducation().getPercentage10th());
            education.setPercentage12th(profileDTO.getEducation().getPercentage12th());
            education.setPercentageGraduation(profileDTO.getEducation().getPercentageGraduation());
            education.setCurrentCGPA(profileDTO.getEducation().getCurrentCGPA());
            education.setBoard10th(profileDTO.getEducation().getBoard10th());
            education.setBoard12th(profileDTO.getEducation().getBoard12th());
            education.setSchool10th(profileDTO.getEducation().getSchool10th());
            education.setSchool12th(profileDTO.getEducation().getSchool12th());

            educationRepository.save(education);
        }

        // Update financial info if provided
        if (profileDTO.getFinancialInfo() != null) {
            FinancialInfo financialInfo = financialInfoRepository.findByStudentProfileId(profile.getId())
                    .orElseGet(() -> FinancialInfo.builder().studentProfile(profile).build());

            financialInfo.setAnnualIncome(profileDTO.getFinancialInfo().getAnnualIncome());
            financialInfo.setIncomeSource(profileDTO.getFinancialInfo().getIncomeSource());
            financialInfo.setBankName(profileDTO.getFinancialInfo().getBankName());
            financialInfo.setAccountNumber(profileDTO.getFinancialInfo().getAccountNumber());
            financialInfo.setIfscCode(profileDTO.getFinancialInfo().getIfscCode());
            financialInfo.setAccountHolderName(profileDTO.getFinancialInfo().getAccountHolderName());
            financialInfo.setPanNumber(profileDTO.getFinancialInfo().getPanNumber());
            financialInfo.setAadharNumber(profileDTO.getFinancialInfo().getAadharNumber());

            financialInfoRepository.save(financialInfo);
        }

        return StudentProfileDTO.fromEntity(updatedProfile);
    }

    @Transactional
    public void deleteStudentProfile(Long userId) {
        StudentProfile profile = studentProfileRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Student Profile", "userId", String.valueOf(userId)));
        
        educationRepository.deleteByStudentProfileId(profile.getId());
        financialInfoRepository.deleteByStudentProfileId(profile.getId());
        studentProfileRepository.delete(profile);
    }

    public boolean hasStudentProfile(Long userId) {
        return studentProfileRepository.findByUserId(userId).isPresent();
    }

    public int calculateProfileCompletion(Long userId) {
        if (!hasStudentProfile(userId)) {
            return 0;
        }

        StudentProfile profile = studentProfileRepository.findByUserId(userId).get();
        int completion = 0;
        int totalFields = 20; // Total number of important fields

        // Profile fields (10 fields)
        if (profile.getDateOfBirth() != null) completion++;
        if (profile.getGender() != null) completion++;
        if (profile.getCategory() != null) completion++;
        if (profile.getState() != null) completion++;
        if (profile.getDomicile() != null) completion++;
        if (profile.getDisabilityStatus() != null) completion++;
        if (profile.getAnnualFamilyIncome() != null) completion++;
        if (profile.getFatherName() != null) completion++;
        if (profile.getMotherName() != null) completion++;
        if (profile.getParentMobile() != null) completion++;

        // Education fields (5 fields)
        if (profile.getEducation() != null) {
            if (profile.getEducation().getCourse() != null) completion++;
            if (profile.getEducation().getEducationLevel() != null) completion++;
            if (profile.getEducation().getUniversity() != null) completion++;
            if (profile.getEducation().getPercentage10th() != null) completion++;
            if (profile.getEducation().getPercentage12th() != null) completion++;
        }

        // Financial fields (5 fields)
        if (profile.getFinancialInfo() != null) {
            if (profile.getFinancialInfo().getAnnualIncome() != null) completion++;
            if (profile.getFinancialInfo().getIncomeSource() != null) completion++;
            if (profile.getFinancialInfo().getBankName() != null) completion++;
            if (profile.getFinancialInfo().getAccountNumber() != null) completion++;
            if (profile.getFinancialInfo().getIfscCode() != null) completion++;
        }

        return (completion * 100) / totalFields;
    }
}