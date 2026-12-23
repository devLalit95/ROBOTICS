package com.scholarship.backend.health;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

import java.time.Duration;

@RestController
public class HealthController {
    public record HealthStatus(String status, String database, String aiService) {}

    private final JdbcTemplate jdbc;
    private final RestClient aiClient;

    public HealthController(
            JdbcTemplate jdbc,
            @Value("${ai.service.url:http://localhost:8000}") String aiBaseUrl) {
        this.jdbc = jdbc;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(2));
        factory.setReadTimeout(Duration.ofSeconds(2));
        this.aiClient = RestClient.builder().baseUrl(aiBaseUrl).requestFactory(factory).build();
    }

    @GetMapping("/api/v1/health")
    public ResponseEntity<HealthStatus> health() {
        boolean dbUp = checkDatabase();
        boolean aiUp = checkAiService();
        String overall = dbUp ? "UP" : "DOWN";
        HttpStatus code = dbUp ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
        return ResponseEntity.status(code).body(new HealthStatus(overall, dbUp ? "UP" : "DOWN", aiUp ? "UP" : "DOWN"));
    }

    private boolean checkDatabase() {
        try {
            Integer one = jdbc.queryForObject("SELECT 1", Integer.class);
            return one != null && one == 1;
        } catch (Exception exception) {
            return false;
        }
    }

    private boolean checkAiService() {
        try {
            var response = aiClient.get().uri("/health").retrieve().toBodilessEntity();
            return response.getStatusCode().is2xxSuccessful();
        } catch (Exception exception) {
            return false;
        }
    }
}
