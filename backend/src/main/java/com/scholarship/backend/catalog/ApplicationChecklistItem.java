package com.scholarship.backend.catalog;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "application_checklist_item",
        uniqueConstraints = @UniqueConstraint(name = "uk_application_document_code",
                columnNames = {"application_id", "document_type_code"}))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
class ApplicationChecklistItem {
    enum Availability { AVAILABLE, MISSING, NOT_SURE }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "application_id", updatable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private ApplicationDraft draft;

    @Column(nullable = false, updatable = false, length = 50)
    private String documentTypeCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Availability availability = Availability.NOT_SURE;

    @UpdateTimestamp
    private Instant updatedAt;

    ApplicationChecklistItem(ApplicationDraft draft, String documentTypeCode) {
        this.draft = draft;
        this.documentTypeCode = documentTypeCode;
    }

    void mark(Availability availability) {
        this.availability = availability;
    }
}
