package com.scholarship.backend.catalog;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;

@Embeddable
public record CatalogDraft(
        @NotBlank @Size(max = 200) @Column(name = "version_title", nullable = false, length = 200) String title,
        @NotBlank @Size(max = 200) @Column(name = "version_provider", nullable = false, length = 200) String provider,
        @NotBlank @Pattern(regexp = "[0-9]{4}-[0-9]{2}") @Column(nullable = false, length = 7) String academicYear,
        @Size(max = 2000) @Column(length = 2000) String summary,
        @Size(max = 12000) @Column(length = 12000) String description,
        @Enumerated(EnumType.STRING) ProviderType providerType,
        @Size(max = 2000) @Column(length = 2000) String benefitText,
        LocalDate startDate,
        LocalDate deadline,
        @Size(max = 2000) @Column(length = 2000) String officialApplicationUrl,
        @Size(max = 200) @Column(length = 200) String sourceTitle,
        @Size(max = 2000) @Column(length = 2000) String sourceUrl,
        LocalDate sourceReviewedAt,
        @NotNull @Enumerated(EnumType.STRING) @Column(nullable = false) Provenance provenance,
        @JdbcTypeCode(SqlTypes.JSON) JsonNode rulesJson,
        @Size(max = 4000) @Column(length = 4000) String demoReferenceText,
        boolean documentRequirementsReviewed,
        @JdbcTypeCode(SqlTypes.JSON) JsonNode documentRequirements
) {
    CatalogDraft copyEvidence() {
        return new CatalogDraft(title, provider, academicYear, summary, description, providerType, benefitText,
                startDate, deadline, officialApplicationUrl, sourceTitle, sourceUrl, sourceReviewedAt, provenance,
                rulesJson == null ? null : rulesJson.deepCopy(), demoReferenceText, documentRequirementsReviewed,
                documentRequirements == null ? null : documentRequirements.deepCopy());
    }

    public enum ProviderType { GOVERNMENT, INSTITUTION, PRIVATE, OTHER }
    public enum Provenance { VERIFIED_SOURCE, DEMO }
}
