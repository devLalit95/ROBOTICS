package com.scholarship.backend.catalog;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "scholarship")
@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
class CatalogScholarship {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, unique = true, length = 180)
    private String slug;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, length = 200)
    private String provider;

    @CreationTimestamp
    private Instant createdAt;

    CatalogScholarship(String slug, CatalogDraft draft) {
        this.slug = slug;
        this.title = draft.title();
        this.provider = draft.provider();
    }
}
