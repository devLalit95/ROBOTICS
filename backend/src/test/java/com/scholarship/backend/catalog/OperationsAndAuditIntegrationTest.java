package com.scholarship.backend.catalog;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.repository.UserRepository;
import com.scholarship.backend.security.JwtService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;

import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class OperationsAndAuditIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JwtService jwt;
    @Autowired UserRepository users;
    @Autowired JdbcTemplate jdbc;

    private String adminToken;
    private String studentToken;

    @BeforeEach
    void setup() {
        adminToken = tokenFor("ops-admin@example.test", User.Role.ADMIN);
        studentToken = tokenFor("ops-student@example.test", User.Role.STUDENT);
    }

    @AfterEach
    void cleanup() {
        jdbc.execute("DELETE FROM audit_event");
        jdbc.execute("DELETE FROM scholarship_document");
        jdbc.execute("DELETE FROM scholarship_version");
        jdbc.execute("DELETE FROM scholarship");
        users.deleteAll();
    }

    @Test
    void healthIsPublicAndOverviewTracksCountsAndAuditEvents() throws Exception {
        mvc.perform(get("/api/v1/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.database").value("UP"));

        mvc.perform(get("/api/v1/admin/overview")).andExpect(status().isUnauthorized());
        mvc.perform(get("/api/v1/admin/overview").header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        // Trigger a failed login audit event
        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"ops-student@example.test\",\"password\":\"wrong-secret\"}"))
                .andExpect(status().isUnauthorized());

        // Create and publish a draft version
        String createBody = """
                {
                  "slug": "ops-demo-%s",
                  "draft": {
                    "title": "Ops Demo",
                    "provider": "Demo Org",
                    "academicYear": "2026-27",
                    "summary": "Summary",
                    "providerType": "INSTITUTION",
                    "provenance": "DEMO",
                    "sourceTitle": "Demo",
                    "sourceReviewedAt": "2026-12-23",
                    "demoReferenceText": "Income limit INR 250000.",
                    "documentRequirementsReviewed": true,
                    "documentRequirements": [],
                    "rulesJson": {
                      "id": "income",
                      "label": "Income",
                      "field": "annualFamilyIncome",
                      "operator": "LTE",
                      "value": 250000,
                      "source": {
                        "title": "Demo",
                        "section": "Income",
                        "excerpt": "Income limit INR 250000.",
                        "demoReference": true
                      }
                    }
                  }
                }
                """.formatted(UUID.randomUUID().toString().substring(0, 8));

        String created = mvc.perform(post("/api/v1/admin/scholarships")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createBody))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        String versionId = json.readTree(created).path("id").asText();

        mvc.perform(post("/api/v1/admin/versions/" + versionId + "/publish")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lockVersion\":0}"))
                .andExpect(status().isOk());

        mvc.perform(get("/api/v1/admin/overview").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.publishedVersions").value(1))
                .andExpect(jsonPath("$.draftVersions").value(0))
                .andExpect(jsonPath("$.studentCount").value(1))
                .andExpect(jsonPath("$.recentAuditEvents[?(@.action=='VERSION_PUBLISHED')]").exists())
                .andExpect(jsonPath("$.recentAuditEvents[?(@.action=='SCHOLARSHIP_CREATED')]").exists())
                .andExpect(jsonPath("$.recentAuditEvents[?(@.action=='AUTH_LOGIN_FAILED')]").exists());
    }

    private String tokenFor(String email, User.Role role) {
        var user = users.save(User.builder()
                .email(email)
                .role(role)
                .name(email)
                .mobile("9876543210")
                .password("unused-in-this-test")
                .build());
        return jwt.generateToken(user);
    }
}
