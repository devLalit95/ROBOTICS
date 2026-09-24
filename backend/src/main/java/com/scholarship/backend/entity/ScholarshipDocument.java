package com.scholarship.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "scholarship_documents")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScholarshipDocument {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scholarship_id", nullable = false)
    private Scholarship scholarship;
    
    @Column(name = "document_name", nullable = false)
    private String documentName;
    
    @Column(name = "document_type", nullable = false)
    private String documentType;
    
    @Column(name = "required", nullable = false)
    @Builder.Default
    private Boolean required = true;
    
    @Column(name = "description")
    private String description;
}