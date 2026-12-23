package com.scholarship.backend.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "eligibility_rules")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class EligibilityRule {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "scholarship_id", nullable = false)
    private Scholarship scholarship;
    
    @Column(name = "field_name", nullable = false)
    private String fieldName;
    
    @Column(name = "operator", nullable = false)
    private String operator;
    
    @Column(name = "\"value\"", nullable = false)
    private String value;
    
    @Column(name = "logic_group")
    private String logicGroup;
    
    @Column(name = "description")
    private String description;
}
