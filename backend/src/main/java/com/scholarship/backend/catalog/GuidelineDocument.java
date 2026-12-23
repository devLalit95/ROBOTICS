package com.scholarship.backend.catalog;

import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "scholarship_document", uniqueConstraints = @UniqueConstraint(
        name = "uk_guideline_version_hash", columnNames = {"version_id", "sha256"}))
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
class GuidelineDocument {
    enum IndexStatus { PENDING, PROCESSING, INDEXED, FAILED }

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "version_id", updatable = false)
    private CatalogVersion version;

    @Column(nullable = false, length = 200, updatable = false)
    private String displayName;

    @Column(nullable = false, length = 40, updatable = false)
    private String mimeType;

    @Column(nullable = false, updatable = false)
    private UUID storageKey;

    @Column(nullable = false, length = 64, updatable = false)
    private String sha256;

    @Column(nullable = false, updatable = false)
    private long sizeBytes;

    private Integer pageCount;
    private Integer lineCount;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private IndexStatus indexStatus = IndexStatus.PENDING;

    private Integer chunkCount;

    @Column(length = 160)
    private String embeddingModel;

    @Column(length = 500)
    private String indexError;

    private Instant indexedAt;

    @CreationTimestamp
    private Instant createdAt;

    GuidelineDocument(CatalogVersion version, String displayName, String mimeType, UUID storageKey, String sha256,
                      long sizeBytes, Integer pageCount, Integer lineCount) {
        this.version = version;
        this.displayName = displayName;
        this.mimeType = mimeType;
        this.storageKey = storageKey;
        this.sha256 = sha256;
        this.sizeBytes = sizeBytes;
        this.pageCount = pageCount;
        this.lineCount = lineCount;
    }

    GuidelineDocument copyTo(CatalogVersion target) {
        return new GuidelineDocument(target, displayName, mimeType, storageKey, sha256, sizeBytes, pageCount, lineCount);
    }

    void markIndexed(int chunkCount, String embeddingModel) {
        this.indexStatus = IndexStatus.INDEXED;
        this.chunkCount = chunkCount;
        this.embeddingModel = embeddingModel;
        this.indexError = null;
        this.indexedAt = Instant.now();
    }

    void markFailed(String error) {
        this.indexStatus = IndexStatus.FAILED;
        this.indexError = error;
    }
}
