package com.scholarship.backend.catalog;

import com.scholarship.backend.entity.User;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "scholarship_version", uniqueConstraints = @UniqueConstraint(
        name = "uk_scholarship_year_revision", columnNames = {"scholarship_id", "academic_year", "revision"}),
        indexes = @Index(name = "ix_scholarship_version_status_deadline", columnList = "status, deadline"))
@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
class CatalogVersion {
    enum Status { DRAFT, PUBLISHED, SUPERSEDED, ARCHIVED }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scholarship_id", nullable = false, updatable = false)
    private CatalogScholarship scholarship;

    @Column(nullable = false, updatable = false)
    private int revision;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.DRAFT;

    @Embedded
    private CatalogDraft draft;

    @Version
    @Column(name = "optimistic_lock_version", nullable = false)
    private long lockVersion;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private User reviewedBy;

    private Instant publishedAt;

    @CreationTimestamp
    private Instant createdAt;

    @UpdateTimestamp
    private Instant updatedAt;

    CatalogVersion(CatalogScholarship scholarship, int revision, CatalogDraft draft) {
        this.scholarship = scholarship;
        this.revision = revision;
        this.draft = draft;
    }

    void replaceDraft(CatalogDraft draft) {
        this.draft = draft;
    }

    void publish(User reviewer) {
        reviewedBy = reviewer;
        publishedAt = Instant.now();
        status = Status.PUBLISHED;
    }

    void supersede() {
        status = Status.SUPERSEDED;
    }

    void archive() {
        status = Status.ARCHIVED;
    }
}
