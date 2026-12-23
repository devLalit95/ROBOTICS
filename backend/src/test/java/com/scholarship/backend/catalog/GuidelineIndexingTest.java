package com.scholarship.backend.catalog;

import com.fasterxml.jackson.databind.JsonNode;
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
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.support.TransactionTemplate;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class GuidelineIndexingTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired JwtService jwt;
    @Autowired UserRepository users;
    @Autowired CatalogScholarshipRepository scholarships;
    @Autowired CatalogVersionRepository versions;
    @Autowired GuidelineDocumentRepository documents;
    @Autowired GuidelineIndexingService indexingService;
    @Autowired TransactionTemplate transactions;

    @MockBean GuidelineIngestionClient ingestionClient;

    private String adminToken;
    private String studentToken;

    @BeforeEach
    void setup() {
        adminToken = tokenFor("index-admin@example.test", User.Role.ADMIN);
        studentToken = tokenFor("index-student@example.test", User.Role.STUDENT);
    }

    @AfterEach
    void cleanup() {
        reset(ingestionClient);
        documents.deleteAll();
        versions.deleteAll();
        scholarships.deleteAll();
        users.deleteAll();
    }

    @Test
    void adminCanIndexRetryAndReconcileGuidelineDocuments() throws Exception {
        UUID versionId = createDraftVersion();
        byte[] bytes = "Income limit INR 250000.\nMinimum marks 60%.\n".getBytes(StandardCharsets.UTF_8);
        String uploadResp = mvc.perform(multipart("/api/v1/admin/versions/" + versionId + "/documents")
                        .file(new MockMultipartFile("file", "guideline.txt", "text/plain", bytes))
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.indexStatus").value("PENDING"))
                .andReturn().getResponse().getContentAsString();
        UUID documentId = UUID.fromString(json.readTree(uploadResp).path("id").asText());

        // Student cannot trigger indexing.
        mvc.perform(post("/api/v1/admin/documents/" + documentId + "/index")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        // First attempt fails -> FAILED with sanitized message.
        when(ingestionClient.ingest(any(), any(), any(), any(), any(), any(), any()))
                .thenThrow(new GuidelineIngestionClient.IngestionException("AI ingestion service is unavailable."));

        mvc.perform(post("/api/v1/admin/documents/" + documentId + "/index")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isAccepted());

        JsonNode failedDoc = awaitTerminalStatus(versionId, "FAILED");
        assertThat(failedDoc.path("indexError").asText()).isEqualTo("AI ingestion service is unavailable.");

        // Retry succeeds -> INDEXED with chunk count and embedding model.
        reset(ingestionClient);
        when(ingestionClient.ingest(any(), any(), any(), any(), any(), any(), any()))
                .thenReturn(new GuidelineIngestionClient.IngestResult(2, "sentence-transformers/all-MiniLM-L6-v2", 384, "guideline_chunks"));

        mvc.perform(post("/api/v1/admin/documents/" + documentId + "/index")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isAccepted());

        JsonNode indexedDoc = awaitTerminalStatus(versionId, "INDEXED");
        assertThat(indexedDoc.path("chunkCount").asInt()).isEqualTo(2);
        assertThat(indexedDoc.path("embeddingModel").asText()).isEqualTo("sentence-transformers/all-MiniLM-L6-v2");
        assertThat(indexedDoc.path("indexError").isNull()).isTrue();

        // Re-requesting index on an already INDEXED document is idempotent.
        mvc.perform(post("/api/v1/admin/documents/" + documentId + "/index")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.indexStatus").value("INDEXED"));
        verify(ingestionClient, times(1)).ingest(any(), any(), any(), any(), any(), any(), any());

        // Startup reconciliation marks stale PROCESSING rows as FAILED.
        transactions.executeWithoutResult(status -> documents.claimForIndexing(
                documentId, GuidelineDocument.IndexStatus.PROCESSING,
                java.util.List.of(GuidelineDocument.IndexStatus.INDEXED)));
        indexingService.reconcileStaleProcessing();
        var reconciled = documents.findById(documentId).orElseThrow();
        assertThat(reconciled.getIndexStatus()).isEqualTo(GuidelineDocument.IndexStatus.FAILED);
        assertThat(reconciled.getIndexError()).contains("restart");
    }

    private JsonNode awaitTerminalStatus(UUID versionId, String expected) throws Exception {
        long deadline = System.nanoTime() + Duration.ofSeconds(5).toNanos();
        while (System.nanoTime() < deadline) {
            String body = mvc.perform(get("/api/v1/admin/versions/" + versionId + "/documents")
                            .header("Authorization", "Bearer " + adminToken))
                    .andExpect(status().isOk())
                    .andReturn().getResponse().getContentAsString();
            JsonNode doc = json.readTree(body).get(0);
            if (expected.equals(doc.path("indexStatus").asText())) {
                return doc;
            }
            Thread.sleep(25);
        }
        throw new AssertionError("Timed out waiting for indexStatus=" + expected);
    }

    private UUID createDraftVersion() throws Exception {
        String body = """
                {
                  "slug": "indexing-demo",
                  "draft": {
                    "title": "Indexing Demo",
                    "provider": "Demo Org",
                    "academicYear": "2026-27",
                    "summary": "Summary",
                    "providerType": "INSTITUTION",
                    "provenance": "DEMO",
                    "sourceTitle": "Demo",
                    "sourceReviewedAt": "2026-12-23",
                    "demoReferenceText": "Income limit",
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
                        "excerpt": "Income limit",
                        "demoReference": true
                      }
                    }
                  }
                }
                """;
        String resp = mvc.perform(post("/api/v1/admin/scholarships")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return UUID.fromString(json.readTree(resp).path("id").asText());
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
