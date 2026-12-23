package com.scholarship.backend.catalog;

import com.scholarship.backend.entity.User;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.OnDelete;
import org.hibernate.annotations.OnDeleteAction;

import java.io.Serializable;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "saved_scholarship",
        indexes = @Index(name = "ix_saved_scholarship_owner_created", columnList = "student_id, created_at"))
@IdClass(SavedScholarship.Key.class)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
class SavedScholarship {
    @NoArgsConstructor
    @AllArgsConstructor
    @EqualsAndHashCode
    public static class Key implements Serializable {
        private Long student;
        private UUID scholarship;
    }

    @Id
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false, updatable = false)
    @OnDelete(action = OnDeleteAction.CASCADE)
    private User student;

    @Id
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "scholarship_id", nullable = false, updatable = false)
    private CatalogScholarship scholarship;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "saved_version_id", nullable = false, updatable = false)
    private CatalogVersion savedVersion;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    SavedScholarship(User student, CatalogVersion version) {
        this.student = student;
        scholarship = version.getScholarship();
        savedVersion = version;
    }
}
