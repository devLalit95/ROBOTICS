package com.scholarship.backend.assistant;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.repository.UserRepository;
import com.scholarship.backend.security.JwtService;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AssistantIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JwtService jwt;
    @Autowired UserRepository users;
    @Autowired JdbcTemplate jdbc;

    @MockBean GuidelineRetrievalClient retrievalClient;

    private String adminToken;
    private String studentToken;

    @BeforeEach
    void setup() {
        adminToken = tokenFor("assistant-admin@example.test", User.Role.ADMIN);
        studentToken = tokenFor("assistant-student@example.test", User.Role.STUDENT);
    }

    @AfterEach
    void cleanup() {
        reset(retrievalClient);
        jdbc.execute("DELETE FROM scholarship_document");
        jdbc.execute("DELETE FROM scholarship_version");
        jdbc.execute("DELETE FROM scholarship");
        users.deleteAll();
    }

    @Test
    void enforcesAuthAndLengthAndRoutesStructuredIntents() throws Exception {
        mvc.perform(post("/api/v1/assistant/query")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"Find scholarships\"}"))
                .andExpect(status().isUnauthorized());

        mvc.perform(post("/api/v1/assistant/query")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"Find scholarships\"}"))
                .andExpect(status().isForbidden());

        String tooLong = "a".repeat(1001);
        mvc.perform(post("/api/v1/assistant/query")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.createObjectNode().put("question", tooLong).toString()))
                .andExpect(status().isBadRequest());

        UUID versionId = createAndPublishScholarship();

        // SEARCH
        mvc.perform(post("/api/v1/assistant/query")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"Find scholarships\",\"intent\":\"SEARCH\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mode").value("STRUCTURED"))
                .andExpect(jsonPath("$.scholarships[0].title").value("Merit Demo"));

        // ELIGIBILITY (uses Java rule engine)
        mvc.perform(post("/api/v1/assistant/query")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"Am I eligible?\",\"intent\":\"ELIGIBILITY\",\"versionId\":\"" + versionId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.intent").value("ELIGIBILITY"))
                .andExpect(jsonPath("$.mode").value("STRUCTURED"))
                .andExpect(jsonPath("$.eligibility.eligibilityStatus").value("MORE_INFORMATION_REQUIRED"));

        // DOCUMENTS & BENEFITS
        mvc.perform(post("/api/v1/assistant/query")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"Required documents\",\"intent\":\"DOCUMENTS\",\"versionId\":\"" + versionId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").value(org.hamcrest.Matchers.containsString("Income Certificate")));

        mvc.perform(post("/api/v1/assistant/query")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"What is the benefit?\",\"intent\":\"BENEFITS\",\"versionId\":\"" + versionId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.answer").value(org.hamcrest.Matchers.containsString("INR 25,000 per year")));

        // Non-current / unknown version -> CLARIFICATION
        mvc.perform(post("/api/v1/assistant/query")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"Explain guideline\",\"intent\":\"GUIDELINE_QA\",\"versionId\":\"" + UUID.randomUUID() + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mode").value("CLARIFICATION"));
    }

    @Test
    void guidelineQaEnforcesAllowlistRedactsPiiAndHandlesServiceFallback() throws Exception {
        UUID draftId = createDraft();
        byte[] bytes = "Income limit is INR 250000.\n".getBytes(StandardCharsets.UTF_8);
        String uploadResp = mvc.perform(multipart("/api/v1/admin/versions/" + draftId + "/documents")
                        .file(new MockMultipartFile("file", "guideline.txt", "text/plain", bytes))
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        UUID docId = UUID.fromString(json.readTree(uploadResp).path("id").asText());

        // Publish draft
        mvc.perform(post("/api/v1/admin/versions/" + draftId + "/publish")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lockVersion\":0}"))
                .andExpect(status().isOk());

        // Before indexing -> INSUFFICIENT_EVIDENCE
        mvc.perform(post("/api/v1/assistant/query")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"What is the income limit?\",\"intent\":\"GUIDELINE_QA\",\"versionId\":\"" + draftId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mode").value("INSUFFICIENT_EVIDENCE"));

        // Mark document INDEXED
        jdbc.update("UPDATE scholarship_document SET index_status = 'INDEXED', chunk_count = 1 WHERE id = ?", docId);

        UUID rogueDocId = UUID.randomUUID();
        String citedChunkId = UUID.randomUUID().toString();
        when(retrievalClient.retrieve(any(), any(), any(), anyInt())).thenReturn(
                new GuidelineRetrievalClient.RetrieveResponse(
                        "GROUNDED_ANSWER",
                        "The income limit is INR 250,000.",
                        List.of(
                                new GuidelineRetrievalClient.RetrievedChunk(
                                        citedChunkId, docId.toString(), null, 1, 1,
                                        "Income limit is INR 250000.", 0.91),
                                new GuidelineRetrievalClient.RetrievedChunk(
                                        UUID.randomUUID().toString(), docId.toString(), null, 2, 2,
                                        "Uncited excerpt from the approved document.", 0.84),
                                // Unapproved doc must be stripped by Java allowlist
                                new GuidelineRetrievalClient.RetrievedChunk(
                                        UUID.randomUUID().toString(), rogueDocId.toString(), 1, null, null,
                                        "Rogue chunk", 0.99)),
                        List.of(citedChunkId),
                        null));

        mvc.perform(post("/api/v1/assistant/query")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"My email is user@example.com and phone 9876543210. What is the income limit?\",\"intent\":\"GUIDELINE_QA\",\"versionId\":\"" + draftId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mode").value("GROUNDED_ANSWER"))
                .andExpect(jsonPath("$.citations.length()").value(1))
                .andExpect(jsonPath("$.citations[0].documentId").value(docId.toString()))
                .andExpect(jsonPath("$.citations[0].documentTitle").value("guideline.txt"));

        ArgumentCaptor<String> questionCaptor = ArgumentCaptor.forClass(String.class);
        verify(retrievalClient).retrieve(questionCaptor.capture(), any(), any(), anyInt());
        assertThat(questionCaptor.getValue()).doesNotContain("user@example.com").doesNotContain("9876543210");
        assertThat(questionCaptor.getValue()).contains("[REDACTED_EMAIL]").contains("[REDACTED_PHONE]");

        // Service unavailable -> INSUFFICIENT_EVIDENCE with warning
        reset(retrievalClient);
        when(retrievalClient.retrieve(any(), any(), any(), anyInt()))
                .thenThrow(new GuidelineRetrievalClient.RetrievalException("AI retrieval service is unavailable."));

        mvc.perform(post("/api/v1/assistant/query")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"question\":\"What is the income limit?\",\"intent\":\"GUIDELINE_QA\",\"versionId\":\"" + draftId + "\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mode").value("INSUFFICIENT_EVIDENCE"))
                .andExpect(jsonPath("$.warning").value("AI retrieval service is unavailable."));
    }

    private UUID createDraft() throws Exception {
        String body = """
                {
                  "slug": "merit-demo-%s",
                  "draft": {
                    "title": "Merit Demo",
                    "provider": "Demo Org",
                    "academicYear": "2026-27",
                    "summary": "Summary",
                    "providerType": "INSTITUTION",
                    "benefitText": "INR 25,000 per year",
                    "provenance": "DEMO",
                    "sourceTitle": "Demo",
                    "sourceReviewedAt": "2026-12-23",
                    "demoReferenceText": "Income limit INR 250000. Income certificate required.",
                    "documentRequirementsReviewed": true,
                    "documentRequirements": [
                      {
                        "documentTypeCode": "INCOME_CERT",
                        "label": "Income Certificate",
                        "required": true,
                        "source": {
                          "title": "Demo",
                          "section": "Docs",
                          "excerpt": "Income certificate required.",
                          "demoReference": true
                        }
                      }
                    ],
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
        String resp = mvc.perform(post("/api/v1/admin/scholarships")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return UUID.fromString(json.readTree(resp).path("id").asText());
    }

    private UUID createAndPublishScholarship() throws Exception {
        UUID draftId = createDraft();
        JsonNode published = json.readTree(mvc.perform(post("/api/v1/admin/versions/" + draftId + "/publish")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"lockVersion\":0}"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString());
        return UUID.fromString(published.path("id").asText());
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
