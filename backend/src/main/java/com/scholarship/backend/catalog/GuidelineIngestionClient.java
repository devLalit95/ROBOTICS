package com.scholarship.backend.catalog;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.time.Duration;
import java.util.UUID;

@Component
@Slf4j
class GuidelineIngestionClient {
    record IngestResult(int chunkCount, String embeddingModel, int vectorDimension, String collectionName) {}

    static class IngestionException extends RuntimeException {
        IngestionException(String message) {
            super(message);
        }
    }

    private final RestClient client;
    private final String serviceToken;

    GuidelineIngestionClient(
            @Value("${ai.service.url:http://localhost:8000}") String baseUrl,
            @Value("${ai.service.token:local-dev-ai-token}") String serviceToken,
            @Value("${ai.service.ingestion-timeout-seconds:120}") int timeoutSeconds) {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(Math.max(10, Math.min(timeoutSeconds, 120))));
        this.client = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
        this.serviceToken = serviceToken;
    }

    IngestResult ingest(UUID scholarshipId, UUID versionId, UUID documentId, String sha256,
                        String mimeType, String displayName, Resource body) {
        var form = new LinkedMultiValueMap<String, Object>();
        form.add("scholarshipId", scholarshipId.toString());
        form.add("versionId", versionId.toString());
        form.add("documentId", documentId.toString());
        form.add("sha256", sha256);
        form.add("mimeType", mimeType);
        form.add("file", body);

        try {
            var response = client.post()
                    .uri("/internal/ingest")
                    .header("X-Service-Token", serviceToken)
                    .contentType(MediaType.MULTIPART_FORM_DATA)
                    .body(form)
                    .retrieve()
                    .body(IngestResult.class);
            if (response == null || response.chunkCount() <= 0) {
                throw new IngestionException("AI ingestion returned no indexed chunks.");
            }
            return response;
        } catch (RestClientResponseException exception) {
            int code = exception.getStatusCode().value();
            log.warn("AI ingestion failed for document {} with HTTP {}: {}", documentId, code,
                    exception.getResponseBodyAsString());
            if (code >= 400 && code < 500) {
                throw new IngestionException(userFriendlyDetail(exception));
            }
            throw new IngestionException("AI ingestion service failed to process the guideline.");
        } catch (ResourceAccessException exception) {
            log.warn("AI ingestion service unreachable for document {}: {}", documentId, exception.getMessage());
            throw new IngestionException("AI ingestion service is unavailable.");
        }
    }

    /** Extracts the FastAPI `detail` message so admins see the real rejection reason. */
    private static String userFriendlyDetail(RestClientResponseException exception) {
        try {
            var body = exception.getResponseBodyAsString();
            if (body != null && body.contains("\"detail\"")) {
                var detail = new com.fasterxml.jackson.databind.ObjectMapper()
                        .readTree(body).path("detail").asText(null);
                if (detail != null && !detail.isBlank()) {
                    return detail.length() > 300 ? detail.substring(0, 300) : detail;
                }
            }
        } catch (Exception ignored) {
            // fall through to generic message
        }
        return "AI ingestion rejected the guideline document.";
    }

    void deleteDocument(UUID documentId) {
        try {
            client.delete()
                    .uri("/internal/documents/{id}", documentId)
                    .header("X-Service-Token", serviceToken)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception exception) {
            log.warn("Could not remove vector index points for document {}: {}", documentId, exception.getMessage());
        }
    }
}
