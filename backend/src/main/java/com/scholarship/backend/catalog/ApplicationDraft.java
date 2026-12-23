package com.scholarship.backend.catalog;

import com.scholarship.backend.entity.User;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "application_draft",
        uniqueConstraints = @UniqueConstraint(name = "uk_student_version_application_type",
                columnNames = {"student_id", "version_id", "application_type"}),
        indexes = @Index(name = "ix_application_draft_student_updated", columnList = "student_id, updated_at"))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
class ApplicationDraft {
    enum Status { PREPARING, READY, APPLIED_EXTERNALLY, ARCHIVED }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", updatable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private User student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "version_id", updatable = false)
    private CatalogVersion policy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, updatable = false)
    private StudentEligibilityService.ApplicationType applicationType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.PREPARING;

    @OneToMany(mappedBy = "draft", cascade = CascadeType.ALL)
    private List<ApplicationChecklistItem> checklist = new ArrayList<>();

    private Instant selfReportedAppliedAt;

    @Version
    private long lockVersion;

    @CreationTimestamp
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;

    ApplicationDraft(User student, CatalogVersion policy, StudentEligibilityService.ApplicationType applicationType) {
        this.student = student;
        this.policy = policy;
        this.applicationType = applicationType;
        policy.getDraft().documentRequirements().forEach(requirement ->
                checklist.add(new ApplicationChecklistItem(this, requirement.path("documentTypeCode").textValue())));
    }

    void changeStatus(Status status) {
        this.status = status;
        if (status == Status.APPLIED_EXTERNALLY && selfReportedAppliedAt == null) {
            selfReportedAppliedAt = Instant.now();
        }
    }

    void touch() {
        updatedAt = Instant.now();
    }

    boolean checklistEditable() {
        return status == Status.PREPARING || status == Status.READY;
    }
}
