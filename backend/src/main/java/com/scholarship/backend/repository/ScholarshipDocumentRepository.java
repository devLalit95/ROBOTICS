package com.scholarship.backend.repository;

import com.scholarship.backend.entity.ScholarshipDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScholarshipDocumentRepository extends JpaRepository<ScholarshipDocument, Long> {
    
    List<ScholarshipDocument> findByScholarshipId(Long scholarshipId);
    
    void deleteByScholarshipId(Long scholarshipId);
}