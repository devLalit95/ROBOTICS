package com.scholarship.backend.assistant;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

@Component
@Slf4j
public class GuidelineRetrievalClient {
    public record RetrieveRequest(String question, String versionId, List<String> documentIds, int topK) {}

    public record RetrievedChunk(String chunkId, String documentId, Integer page,
                                 Integer lineStart, Integer lineEnd, String text, double score) {}

    public record RetrieveResponse(String mode, String answer, List<RetrievedChunk> chunks,
                                   List<String> citedChunkIds, String warning) {}

    public static class RetrievalException extends RuntimeException {
        public RetrievalException(String message) {
            super(message);
        }
    }

    private final RestClient client;
    private final String serviceToken;

    public GuidelineRetrievalClient(
            @Value("${ai.service.url:http://localhost:8000}") String baseUrl,
            @Value("${ai.service.token:local-dev-ai-token}") String serviceToken,
            @Value("${ai.service.retrieval-timeout-seconds:25}") int timeoutSeconds) {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(3));
        factory.setReadTimeout(Duration.ofSeconds(Math.max(5, Math.min(timeoutSeconds, 60))));
        this.client = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(factory)
                .build();
        this.serviceToken = serviceToken;
    }

    public RetrieveResponse retrieve(String question, UUID versionId, List<UUID> documentIds, int topK) {
        var payload = new RetrieveRequest(
                question,
                versionId.toString(),
                documentIds.stream().map(UUID::toString).toList(),
                topK);
        try {
            var response = client.post()
                    .uri("/internal/retrieve")
                    .header("X-Service-Token", serviceToken)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(RetrieveResponse.class);
            if (response == null) {
                throw new RetrievalException("AI retrieval service returned an empty response.");
            }
            return response;
        } catch (RestClientResponseException exception) {
            log.warn("AI retrieval failed for version {} with HTTP {}", versionId, exception.getStatusCode().value());
            throw new RetrievalException("AI retrieval service failed to process the query.");
        } catch (ResourceAccessException exception) {
            log.warn("AI retrieval service unreachable for version {}: {}", versionId, exception.getMessage());
            throw new RetrievalException("AI retrieval service is unavailable.");
        }
    }
}
