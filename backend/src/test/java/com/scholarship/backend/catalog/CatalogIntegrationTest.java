package com.scholarship.backend.catalog;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.repository.StudentProfileRepository;
import com.scholarship.backend.repository.UserRepository;
import com.scholarship.backend.security.JwtService;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import java.time.LocalDate;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;

import static org.hamcrest.Matchers.contains;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CatalogIntegrationTest {
    private static final String ADMIN = "/api/v1/admin";
    private static final String VERSIONS = ADMIN + "/versions/";
    private static final String CATALOG = "/api/v1/scholarships";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper json;
    @Autowired UserRepository users;
    @Autowired JwtService jwt;
    @Autowired CatalogVersionRepository versions;
    @Autowired CatalogScholarshipRepository scholarships;
    @Autowired StudentProfileRepository profiles;
    @Autowired SavedScholarshipRepository bookmarks;
    @Autowired ApplicationDraftRepository applications;
    @Autowired GuidelineDocumentRepository guidelines;

    @TempDir static Path guidelineDirectory;

    @DynamicPropertySource
    static void guidelineStorage(DynamicPropertyRegistry properties) {
        properties.add("guidelines.storage.directory", () -> guidelineDirectory.toString());
    }

    private User admin;
    private User student;

    @BeforeEach
    void createUsers() {
        admin = addUser("catalog-admin@example.test", User.Role.ADMIN);
        student = addUser("catalog-student@example.test", User.Role.STUDENT);
    }

    @AfterEach
    void cleanUp() {
        applications.deleteAll();
        bookmarks.deleteAll();
        guidelines.deleteAll();
        versions.deleteAll();
        scholarships.deleteAll();
        profiles.deleteAll();
        users.deleteAll();
    }

    @Test
    void guidelineFilesAreScopedToTheirVersionAndHistoricalDraftOwners() throws Exception {
        var initial = create(draft());
        String versionId = initial.path("id").asText();
        String scholarshipId = initial.path("scholarshipId").asText();
        String version = VERSIONS + versionId;
        var bytes = "Demo guideline.\nIncome cannot exceed INR 250,000.\n".getBytes(StandardCharsets.UTF_8);
        var upload = new MockMultipartFile("file", "../sample.txt", "text/plain", bytes);
        as(student, multipart(version + "/documents").file(upload)).andExpect(status().isForbidden());
        JsonNode document = read(as(admin, multipart(version + "/documents").file(upload))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.displayName").value("sample.txt"))
                .andExpect(jsonPath("$.lineCount").value(2)).andExpect(jsonPath("$.indexStatus").value("PENDING"))
                .andExpect(jsonPath("$.sha256").isNotEmpty()).andExpect(jsonPath("$.storageKey").doesNotExist()));
        String id = document.path("id").asText();
        as(admin, multipart(version + "/documents").file(upload)).andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id));
        String download = "/api/v1/documents/" + id + "/download";
        as(student, get(download)).andExpect(status().isNotFound());
        as(admin, get(ADMIN + "/documents/" + id + "/download")).andExpect(status().isOk())
                .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-store")).andExpect(content().bytes(bytes));

        ObjectNode policy = draft();
        policy.remove("demoReferenceText");
        var source = ((ObjectNode) policy.path("rulesJson")).putObject("source");
        source.put("documentId", id).put("lineStart", 2).put("lineEnd", 3);
        JsonNode saved = read(as(admin, put(version).contentType(MediaType.APPLICATION_JSON).content(edit(initial, policy)))
                .andExpect(status().isOk()));
        as(admin, post(version + "/validate")).andExpect(jsonPath("$.publishable").value(false));
        as(admin, delete(ADMIN + "/documents/" + id)).andExpect(status().isConflict());
        source.put("lineEnd", 2);
        saved = read(as(admin, put(version).contentType(MediaType.APPLICATION_JSON).content(edit(saved, policy)))
                .andExpect(status().isOk()));
        as(admin, post(version + "/publish").contentType(MediaType.APPLICATION_JSON).content(lock(saved)))
                .andExpect(status().isOk());
        as(student, get(download)).andExpect(status().isOk()).andExpect(content().bytes(bytes));
        as(student, get(CATALOG + "/" + scholarshipId))
                .andExpect(jsonPath("$.documents[0].id").value(id))
                .andExpect(jsonPath("$.reviewStale").value(true));
        as(admin, delete(ADMIN + "/documents/" + id)).andExpect(status().isConflict());
        as(student, post("/api/v1/applications").contentType(MediaType.APPLICATION_JSON)
                .content(applicationRequest(versionId, "FRESH"))).andExpect(status().isCreated());

        String clonePath = ADMIN + "/scholarships/" + scholarshipId + "/versions";
        JsonNode clone = read(as(admin, post(clonePath).contentType(MediaType.APPLICATION_JSON)
                .content(json.createObjectNode().put("cloneVersionId", versionId).toString())).andExpect(status().isCreated()));
        String cloneVersion = VERSIONS + clone.path("id").asText();
        String newDocumentId = clone.at("/draft/rulesJson/source/documentId").asText();
        org.assertj.core.api.Assertions.assertThat(newDocumentId).isNotBlank().isNotEqualTo(id);
        as(admin, get(cloneVersion + "/documents")).andExpect(jsonPath("$[0].id").value(newDocumentId));
        JsonNode wrongCitation = read(as(admin, put(cloneVersion).contentType(MediaType.APPLICATION_JSON)
                .content(edit(clone, policy))).andExpect(status().isOk()));
        as(admin, post(cloneVersion + "/validate")).andExpect(jsonPath("$.publishable").value(false));
        source.put("documentId", newDocumentId);
        JsonNode corrected = read(as(admin, put(cloneVersion).contentType(MediaType.APPLICATION_JSON)
                .content(edit(wrongCitation, policy))).andExpect(status().isOk()));
        as(admin, post(cloneVersion + "/publish").contentType(MediaType.APPLICATION_JSON).content(lock(corrected)))
                .andExpect(status().isOk());

        User other = addUser("other-guideline-student@example.test", User.Role.STUDENT);
        as(other, get(download)).andExpect(status().isNotFound());
        as(student, get(download)).andExpect(status().isOk()).andExpect(content().bytes(bytes));
        as(other, get("/api/v1/documents/" + newDocumentId + "/download")).andExpect(status().isOk());
    }

    @Test
    void guidelineUploadRejectsInvalidTypesAndEmptyScansAndAcceptsTextBasedPdf() throws Exception {
        String path = VERSIONS + create(draft()).path("id").asText() + "/documents";
        as(admin, multipart(path).file(new MockMultipartFile("file", "guideline.html", "text/html",
                "<h1>Not a guideline file</h1>".getBytes(StandardCharsets.UTF_8)))).andExpect(status().isUnsupportedMediaType());
        as(admin, multipart(path).file(new MockMultipartFile("file", "guideline.txt", "text/plain",
                new byte[]{0, 1, 2, 3}))).andExpect(status().isBadRequest());
        as(admin, multipart(path).file(new MockMultipartFile("file", "guideline.pdf", "application/pdf",
                "%PDF-1.7\ninvalid".getBytes(StandardCharsets.UTF_8)))).andExpect(status().isBadRequest());
        as(admin, multipart(path).file(new MockMultipartFile("file", "guideline.pdf", "application/pdf",
                pdf(false)))).andExpect(status().isBadRequest());
        JsonNode pdf = read(as(admin, multipart(path).file(new MockMultipartFile("file", "guideline.pdf", "application/pdf",
                pdf(true)))).andExpect(status().isCreated()).andExpect(jsonPath("$.pageCount").value(1)));
        as(admin, delete(ADMIN + "/documents/" + pdf.path("id").asText())).andExpect(status().isNoContent());
        as(admin, get(path)).andExpect(jsonPath("$.length()").value(0));
    }

    private static byte[] pdf(boolean withText) throws Exception {
        try (var document = new PDDocument(); var bytes = new ByteArrayOutputStream()) {
            var page = new PDPage();
            document.addPage(page);
            if (withText) {
                try (var stream = new PDPageContentStream(document, page)) {
                    stream.beginText();
                    stream.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                    stream.newLineAtOffset(72, 700);
                    stream.showText("Synthetic scholarship guideline");
                    stream.endText();
                }
            }
            document.save(bytes);
            return bytes.toByteArray();
        }
    }

    @Test
    void applicationReadinessUsesRequiredChecklistItemsTheCurrentProfileAndThePinnedVersion() throws Exception {
        String path = "/api/v1/applications";
        String statusReady = "{\"status\":\"READY\"}";
        ObjectNode policy = applicationPolicy();
        JsonNode published = publishPolicy("application-policy", policy);
        String versionId = published.path("id").asText();
        String body = applicationRequest(versionId, "FRESH");
        mvc.perform(get(path)).andExpect(status().isUnauthorized());
        as(admin, post(path).contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isForbidden());
        JsonNode created = read(as(student, post(path).contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PREPARING"))
                .andExpect(jsonPath("$.guideline.versionId").value(versionId))
                .andExpect(jsonPath("$.checklist[0].source.title").value("Demo guideline"))
                .andExpect(jsonPath("$.checklist[0].availability").value("NOT_SURE"))
                .andExpect(jsonPath("$.readiness.requiredCount").value(1)));
        String id = created.path("id").asText();
        String detail = path + "/" + id;
        String requiredItem = created.at("/checklist/0/id").asText();
        as(student, post(path).contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(id));
        as(student, post(path).contentType(MediaType.APPLICATION_JSON).content(applicationRequest(versionId, "RENEWAL")))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.applicationType").value("RENEWAL"));
        as(student, get(path)).andExpect(jsonPath("$.totalElements").value(2));

        User other = addUser("other-application-student@example.test", User.Role.STUDENT);
        as(other, get(detail)).andExpect(status().isNotFound());
        as(other, get(detail + "/guideline")).andExpect(status().isNotFound());
        as(other, patch(detail + "/status").contentType(MediaType.APPLICATION_JSON).content(statusReady))
                .andExpect(status().isNotFound());
        as(other, patch(detail + "/checklist/" + requiredItem).contentType(MediaType.APPLICATION_JSON)
                .content("{\"availability\":\"AVAILABLE\"}")).andExpect(status().isNotFound());

        as(student, patch(detail + "/checklist/" + requiredItem).contentType(MediaType.APPLICATION_JSON)
                .content("{\"availability\":\"AVAILABLE\"}")).andExpect(status().isOk())
                .andExpect(jsonPath("$.readiness.availableRequiredCount").value(1))
                .andExpect(jsonPath("$.readiness.canMarkReady").value(false));
        as(student, patch(detail + "/status").contentType(MediaType.APPLICATION_JSON).content(statusReady))
                .andExpect(status().isConflict());
        as(student, post("/api/students/me").contentType(MediaType.APPLICATION_JSON)
                .content("{\"annualFamilyIncome\":200000}")).andExpect(status().isOk());
        as(student, patch(detail + "/status").contentType(MediaType.APPLICATION_JSON).content(statusReady))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("READY"))
                .andExpect(jsonPath("$.checklist[1].availability").value("NOT_SURE"));
        as(student, put("/api/students/me").contentType(MediaType.APPLICATION_JSON)
                .content("{\"annualFamilyIncome\":300000}")).andExpect(status().isOk());
        as(student, get(path).param("status", "READY")).andExpect(jsonPath("$.totalElements").value(0));
        as(student, get(detail)).andExpect(jsonPath("$.status").value("PREPARING"));
        as(student, put("/api/students/me").contentType(MediaType.APPLICATION_JSON)
                .content("{\"annualFamilyIncome\":200000}")).andExpect(status().isOk());
        as(student, get(detail)).andExpect(jsonPath("$.status").value("PREPARING"));
        as(student, patch(detail + "/status").contentType(MediaType.APPLICATION_JSON).content(statusReady))
                .andExpect(jsonPath("$.status").value("READY"));
        JsonNode clone = read(as(admin, post(ADMIN + "/scholarships/" + published.path("scholarshipId").asText() + "/versions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.createObjectNode().put("cloneVersionId", versionId).toString())).andExpect(status().isCreated()));
        as(admin, post(VERSIONS + clone.path("id").asText() + "/publish").contentType(MediaType.APPLICATION_JSON)
                .content(lock(clone))).andExpect(status().isOk());
        as(student, get(detail)).andExpect(jsonPath("$.status").value("PREPARING"))
                .andExpect(jsonPath("$.guideline.policyStatus").value("SUPERSEDED"))
                .andExpect(jsonPath("$.readiness.canMarkReady").value(false));
        as(student, get(detail + "/guideline")).andExpect(jsonPath("$.versionId").value(versionId));
        as(other, post(path).contentType(MediaType.APPLICATION_JSON).content(body)).andExpect(status().isNotFound());
    }

    @Test
    void emptyChecklistHasZeroCountsAndSupportsSelfReportingAndArchive() throws Exception {
        String path = "/api/v1/applications";
        var policy = publishPolicy("closed-application", draft().put("deadline", CatalogService.today().minusDays(1).toString()));
        var draft = read(as(student, post(path).contentType(MediaType.APPLICATION_JSON)
                .content(applicationRequest(policy.path("id").asText(), "RENEWAL"))).andExpect(status().isCreated())
                .andExpect(jsonPath("$.readiness.requiredCount").value(0))
                .andExpect(jsonPath("$.readiness.availableRequiredCount").value(0))
                .andExpect(jsonPath("$.readiness.availability").value("CLOSED"))
                .andExpect(jsonPath("$.readiness.canMarkReady").value(false)));
        String detail = path + "/" + draft.path("id").asText();
        as(student, patch(detail + "/status").contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"READY\"}")).andExpect(status().isConflict());
        as(student, patch(detail + "/status").contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"APPLIED_EXTERNALLY\"}")).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPLIED_EXTERNALLY"))
                .andExpect(jsonPath("$.selfReportedAppliedAt").isNotEmpty());
        as(student, patch(detail + "/status").contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"ARCHIVED\"}")).andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ARCHIVED"))
                .andExpect(jsonPath("$.selfReportedAppliedAt").isNotEmpty());
        as(student, patch(detail + "/status").contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"APPLIED_EXTERNALLY\"}")).andExpect(status().isConflict());
    }

    private String applicationRequest(String versionId, String type) {
        return json.createObjectNode().put("versionId", versionId).put("applicationType", type).toString();
    }

    private ObjectNode applicationPolicy() throws Exception {
        LocalDate today = CatalogService.today();
        ObjectNode policy = withDates(draft(), today, today.plusDays(5));
        var documents = policy.putArray("documentRequirements");
        documents.addObject().put("documentTypeCode", "INCOME").put("label", "Income evidence").put("required", true)
                .set("source", policy.at("/rulesJson/source").deepCopy());
        documents.addObject().put("documentTypeCode", "REFERENCE").put("label", "Reference letter").put("required", false)
                .set("source", policy.at("/rulesJson/source").deepCopy());
        return policy;
    }

    @Test
    void bookmarksAreIdempotentPrivateAndFollowPublishedRevisions() throws Exception {
        var draft = create(draft());
        String id = draft.path("id").asText();
        String scholarship = draft.path("scholarshipId").asText();
        String savedPath = "/api/v1/saved";
        String bookmark = savedPath + "/" + scholarship;
        User other = addUser("other-bookmark-student@example.test", User.Role.STUDENT);
        mvc.perform(get(savedPath)).andExpect(status().isUnauthorized());
        as(admin, get(savedPath)).andExpect(status().isForbidden());
        as(student, put(bookmark)).andExpect(status().isNotFound());
        read(as(admin, post(VERSIONS + id + "/publish").contentType(MediaType.APPLICATION_JSON)
                .content(lock(draft))).andExpect(status().isOk()));

        as(student, put(bookmark)).andExpect(status().isNoContent());
        as(student, put(bookmark)).andExpect(status().isNoContent());
        as(other, delete(bookmark)).andExpect(status().isNoContent());
        as(other, get(savedPath)).andExpect(jsonPath("$.totalElements").value(0));
        as(other, get(CATALOG + "/" + scholarship)).andExpect(jsonPath("$.saved").value(false));
        as(student, get(CATALOG + "/" + scholarship)).andExpect(jsonPath("$.saved").value(true));
        as(student, get(savedPath)).andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.items[0].status").value("CURRENT"))
                .andExpect(jsonPath("$.items[0].currentVersionId").value(id));

        JsonNode clone = read(as(admin, post(ADMIN + "/scholarships/" + scholarship + "/versions")
                .contentType(MediaType.APPLICATION_JSON)
                .content(json.createObjectNode().put("cloneVersionId", id).toString())).andExpect(status().isCreated()));
        String cloneId = clone.path("id").asText();
        JsonNode published = read(as(admin, post(VERSIONS + cloneId + "/publish")
                .contentType(MediaType.APPLICATION_JSON).content(lock(clone))).andExpect(status().isOk()));
        as(student, get(savedPath)).andExpect(jsonPath("$.items[0].status").value("UPDATED"))
                .andExpect(jsonPath("$.items[0].currentVersionId").value(cloneId));

        as(admin, post(VERSIONS + cloneId + "/archive").contentType(MediaType.APPLICATION_JSON)
                .content(lock(published))).andExpect(status().isOk());
        as(student, get(savedPath)).andExpect(jsonPath("$.items[0].status").value("ARCHIVED"))
                .andExpect(jsonPath("$.items[0].currentVersionId").isEmpty());
        as(other, put(bookmark)).andExpect(status().isNotFound());
        as(student, delete(bookmark)).andExpect(status().isNoContent());
        as(student, delete(bookmark)).andExpect(status().isNoContent());
        as(student, get(savedPath)).andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void recommendationsRankCurrentPoliciesAndUseOnlyTheSignedInStudentsFacts() throws Exception {
        String path = "/api/v1/recommendations";
        LocalDate today = CatalogService.today();
        as(student, post("/api/students/me").contentType(MediaType.APPLICATION_JSON)
                .content("{\"annualFamilyIncome\":200000}")).andExpect(status().isOk());
        publishPolicy("later", withDates(draft().put("title", "Later"), today, today.plusDays(15)));
        publishPolicy("beta", withDates(draft().put("title", "Beta"), today, today.plusDays(2)));
        publishPolicy("alpha", withDates(draft().put("title", "alpha"), today, today.plusDays(2)));
        publishPolicy("upcoming", withDates(draft().put("title", "Upcoming"), today.plusDays(1), today.plusDays(2)));
        publishPolicy("closed", withDates(draft().put("title", "Closed"), today.minusDays(2), today.minusDays(1)));
        publishPolicy("unknown", draft().put("title", "Unknown dates"));

        ObjectNode missing = withDates(draft().put("title", "Missing information"), today, today);
        ((ObjectNode) missing.path("rulesJson")).put("field", "graduationPercent").put("value", 75);
        publishPolicy("missing", missing);
        ObjectNode failed = withDates(draft().put("title", "Income too high"), today, today);
        ((ObjectNode) failed.path("rulesJson")).put("value", 100000);
        publishPolicy("failed", failed);
        ObjectNode manual = withDates(draft().put("title", "Manual check"), today, today);
        ObjectNode manualRule = (ObjectNode) manual.path("rulesJson");
        manualRule.remove(java.util.List.of("field", "value"));
        manualRule.put("operator", "MANUAL").put("label", "Review synthetic evidence");
        JsonNode archived = publishPolicy("archived", withDates(draft().put("title", "Archived"), today, today));
        as(admin, post(VERSIONS + archived.path("id").asText() + "/archive")
                .contentType(MediaType.APPLICATION_JSON).content(lock(archived))).andExpect(status().isOk());
        publishPolicy("manual", manual);

        mvc.perform(get(path)).andExpect(status().isUnauthorized());
        as(admin, get(path)).andExpect(status().isForbidden());
        as(student, get(path)).andExpect(status().isOk())
                .andExpect(jsonPath("$.items[*].scholarship.title",
                        contains("alpha", "Beta", "Later", "Upcoming", "Missing information", "Manual check")))
                .andExpect(jsonPath("$.items[4].missingProfileFields[0]").value("graduationPercent"))
                .andExpect(jsonPath("$.items[5].eligibilityStatus").value("MANUAL_VERIFICATION_REQUIRED"));
        as(student, get(path).param("size", "2").param("page", "1"))
                .andExpect(jsonPath("$.totalElements").value(6))
                .andExpect(jsonPath("$.items[*].scholarship.title", contains("Later", "Upcoming")));
        as(student, get(path).param("size", "51")).andExpect(status().isBadRequest());
        as(student, get(path).param("includeClosed", "true").param("includeUnknown", "true"))
                .andExpect(jsonPath("$.items[*].scholarship.title",
                        contains("alpha", "Beta", "Later", "Upcoming", "Unknown dates", "Closed",
                                "Missing information", "Manual check")));
        as(student, get(CATALOG).param("q", "Income too high")).andExpect(jsonPath("$.totalElements").value(1));

        User other = addUser("recommendation-student@example.test", User.Role.STUDENT);
        as(other, get(path).param("size", "1")).andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].eligibilityStatus").value("MORE_INFORMATION_REQUIRED"));
        as(student, put("/api/students/me").contentType(MediaType.APPLICATION_JSON)
                .content("{\"annualFamilyIncome\":300000}")).andExpect(status().isOk());
        as(student, get(path)).andExpect(jsonPath("$.items[*].scholarship.title",
                contains("Missing information", "Manual check")));
    }

    private ObjectNode withDates(ObjectNode draft, LocalDate start, LocalDate deadline) {
        return draft.put("startDate", start.toString()).put("deadline", deadline.toString());
    }

    private JsonNode publishPolicy(String slug, ObjectNode draft) throws Exception {
        var body = json.createObjectNode().put("slug", slug);
        body.set("draft", draft);
        JsonNode initial = read(as(admin, post(ADMIN + "/scholarships").contentType(MediaType.APPLICATION_JSON)
                .content(body.toString())).andExpect(status().isCreated()));
        return read(as(admin, post(VERSIONS + initial.path("id").asText() + "/publish")
                .contentType(MediaType.APPLICATION_JSON).content(lock(initial))).andExpect(status().isOk()));
    }

    @Test
    void publishesAndRevisesAReviewedDemoBeforeArchivingIt() throws Exception {
        JsonNode initial = create(draft());
        String id = initial.path("id").asText();
        String scholarship = initial.path("scholarshipId").asText();
        as(student, get(CATALOG)).andExpect(jsonPath("$.totalElements").value(0));
        as(student, get(CATALOG + "/" + scholarship)).andExpect(status().isNotFound());
        as(admin, post(VERSIONS + id + "/validate")).andExpect(jsonPath("$.publishable").value(true));
        as(admin, post(VERSIONS + id + "/preview").contentType(MediaType.APPLICATION_JSON)
                .content("{\"syntheticProfile\":{\"annualFamilyIncome\":250000}}"))
                .andExpect(jsonPath("$.synthetic").value(true))
                .andExpect(jsonPath("$.evaluation.eligibilityStatus").value("POTENTIALLY_ELIGIBLE"));

        JsonNode published = read(as(admin, post(VERSIONS + id + "/publish")
                .contentType(MediaType.APPLICATION_JSON).content(lock(initial)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("PUBLISHED")));
        as(student, get(CATALOG).param("q", "policy")).andExpect(jsonPath("$.items[0].provenance").value("DEMO"));
        as(student, get(CATALOG).param("q", "%")).andExpect(jsonPath("$.totalElements").value(0));
        as(student, get(CATALOG + "/" + scholarship)).andExpect(jsonPath("$.versionId").value(id));
        as(admin, put(VERSIONS + id).contentType(MediaType.APPLICATION_JSON).content(edit(published, draft())))
                .andExpect(status().isConflict());

        JsonNode clone = read(as(admin, post(ADMIN + "/scholarships/" + scholarship + "/versions")
                .contentType(MediaType.APPLICATION_JSON).content(json.createObjectNode().put("cloneVersionId", id).toString()))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.revision").value(2)));
        String cloneId = clone.path("id").asText();
        JsonNode updated = read(as(admin, put(VERSIONS + cloneId).contentType(MediaType.APPLICATION_JSON)
                .content(edit(clone, draft().put("title", "Revised demo policy")))).andExpect(status().isOk()));
        as(admin, post(VERSIONS + cloneId + "/publish").contentType(MediaType.APPLICATION_JSON).content(lock(clone)))
                .andExpect(status().isConflict());
        JsonNode replacement = read(as(admin, post(VERSIONS + cloneId + "/publish")
                .contentType(MediaType.APPLICATION_JSON).content(lock(updated))).andExpect(status().isOk()));
        as(admin, get(VERSIONS + id)).andExpect(jsonPath("$.status").value("SUPERSEDED"))
                .andExpect(jsonPath("$.draft.title").value("Demo policy"));
        as(student, get(CATALOG + "/" + scholarship)).andExpect(jsonPath("$.versionId").value(cloneId));
        as(admin, post(VERSIONS + cloneId + "/archive").contentType(MediaType.APPLICATION_JSON).content(lock(replacement)))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ARCHIVED"));
        as(student, get(CATALOG + "/" + scholarship)).andExpect(status().isNotFound());
    }

    @Test
    void rejectsUnreviewedEvidenceAndKeepsDraftOutOfCatalog() throws Exception {
        var draft = draft();
        ((ObjectNode) draft.path("rulesJson").path("source")).put("excerpt", "Unreviewed text");
        JsonNode initial = create(draft);
        String path = VERSIONS + initial.path("id").asText();
        as(admin, post(path + "/validate")).andExpect(status().isOk())
                .andExpect(jsonPath("$.publishable").value(false));
        as(admin, post(path + "/publish").contentType(MediaType.APPLICATION_JSON).content(lock(initial)))
                .andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
        as(student, get(CATALOG)).andExpect(jsonPath("$.totalElements").value(0));
        as(admin, delete(path).param("lockVersion", initial.path("lockVersion").asText()))
                .andExpect(status().isNoContent());
        as(admin, get(path)).andExpect(status().isNotFound());
    }

    @Test
    void rejectsMalformedDraftsAndEnforcesBackendRoles() throws Exception {
        mvc.perform(get(ADMIN + "/scholarships")).andExpect(status().isUnauthorized());
        as(student, get(ADMIN + "/scholarships")).andExpect(status().isForbidden());
        String token = jwt.generateToken(admin);
        admin.setStatus(false);
        users.saveAndFlush(admin);
        mvc.perform(get(ADMIN + "/scholarships").header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
                .andExpect(status().isUnauthorized());
        as(student, get(CATALOG).param("size", "51")).andExpect(status().isBadRequest());
        as(student, get(CATALOG + "/not-a-uuid")).andExpect(status().isBadRequest());
    }

    @Test
    void invalidRuleAndReversedDatesFailBeforeDraftIsSaved() throws Exception {
        ObjectNode invalidRules = draft();
        ((ObjectNode) invalidRules.path("rulesJson")).put("operator", "NO_SUCH_OPERATOR");
        as(admin, createRequest(invalidRules)).andExpect(status().isBadRequest());
        as(admin, createRequest(draft().put("startDate", "2027-02-01").put("deadline", "2027-01-01")))
                .andExpect(status().isBadRequest());
        as(admin, get(ADMIN + "/scholarships")).andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void evaluatesOnlyTheAuthenticatedStudentsCurrentProfileAndCurrentPolicy() throws Exception {
        JsonNode initial = create(draft());
        String versionId = initial.path("id").asText();
        String evaluate = "/api/v1/eligibility/evaluate";
        String payload = json.createObjectNode().put("versionId", versionId).toString();
        as(student, post(evaluate).contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(status().isNotFound());
        JsonNode published = read(as(admin, post(VERSIONS + versionId + "/publish")
                .contentType(MediaType.APPLICATION_JSON).content(lock(initial))).andExpect(status().isOk()));
        as(admin, post(evaluate).contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(status().isForbidden());
        as(student, post(evaluate).contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(jsonPath("$.eligibilityStatus").value("MORE_INFORMATION_REQUIRED"))
                .andExpect(jsonPath("$.missingProfileFields[0]").value("annualFamilyIncome"));
        as(student, post("/api/students/me").contentType(MediaType.APPLICATION_JSON)
                .content("{\"annualFamilyIncome\":0}")).andExpect(status().isOk())
                .andExpect(jsonPath("$.userId").value(student.getId()));
        as(student, post(evaluate).contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(jsonPath("$.eligibilityStatus").value("POTENTIALLY_ELIGIBLE"))
                .andExpect(jsonPath("$.resultTree.actual").value(0));
        var otherStudent = addUser("catalog-other@example.test", User.Role.STUDENT);
        as(otherStudent, get("/api/students/me")).andExpect(status().isNotFound());
        as(otherStudent, post(evaluate).contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(jsonPath("$.eligibilityStatus").value("MORE_INFORMATION_REQUIRED"));
        as(admin, get("/api/students/me")).andExpect(status().isForbidden());
        as(student, put("/api/students/me").contentType(MediaType.APPLICATION_JSON)
                .content("{\"annualFamilyIncome\":250001}")).andExpect(status().isOk());
        as(student, post(evaluate).contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(jsonPath("$.eligibilityStatus").value("NOT_ELIGIBLE"));
        as(admin, post(VERSIONS + versionId + "/archive").contentType(MediaType.APPLICATION_JSON)
                .content(lock(published))).andExpect(status().isOk());
        as(student, post(evaluate).contentType(MediaType.APPLICATION_JSON).content(payload))
                .andExpect(status().isNotFound());
    }

    @Test
    void preservesExactRuleAmountsThroughJsonPersistence() throws Exception {
        var draft = draft();
        var preciseAmount = new java.math.BigDecimal("250000.00000000001");
        ((ObjectNode) draft.path("rulesJson")).put("value", preciseAmount);
        JsonNode initial = create(draft);
        String id = initial.path("id").asText();
        String response = as(admin, get(VERSIONS + id)).andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode view = json.readTree(response);
        org.assertj.core.api.Assertions.assertThat(view.at("/draft/rulesJson/value").decimalValue())
                .isEqualByComparingTo(preciseAmount);
        org.assertj.core.api.Assertions.assertThat(json.readTree(view.path("rulesJsonText").textValue())
                        .path("value").decimalValue())
                .isEqualByComparingTo(preciseAmount);
    }

    private User addUser(String email, User.Role role) {
        return users.save(User.builder().email(email).role(role).name("Catalog test")
                .mobile("9876543210").password("unused-in-this-test").build());
    }

    private ResultActions as(User user, MockHttpServletRequestBuilder request) throws Exception {
        return mvc.perform(request.header(HttpHeaders.AUTHORIZATION, "Bearer " + jwt.generateToken(user)))
                .andDo(result -> {
                    if (result.getResolvedException() instanceof jakarta.servlet.ServletException failure) {
                        failure.printStackTrace();
                    }
                });
    }

    private JsonNode create(ObjectNode draft) throws Exception {
        return read(as(admin, createRequest(draft)).andExpect(status().isCreated()));
    }

    private MockHttpServletRequestBuilder createRequest(ObjectNode draft) {
        var payload = json.createObjectNode().put("slug", "demo-policy");
        payload.set("draft", draft);
        return post(ADMIN + "/scholarships").contentType(MediaType.APPLICATION_JSON).content(payload.toString());
    }

    private JsonNode read(ResultActions response) throws Exception {
        return json.readTree(response.andReturn().getResponse().getContentAsString());
    }

    private String lock(JsonNode version) {
        return json.createObjectNode().put("lockVersion", version.path("lockVersion").asLong()).toString();
    }

    private String edit(JsonNode version, ObjectNode draft) {
        var payload = json.createObjectNode().put("lockVersion", version.path("lockVersion").asLong());
        payload.set("draft", draft);
        return payload.toString();
    }

    private ObjectNode draft() throws Exception {
        return (ObjectNode) json.readTree("""
                {
                  "title": "Demo policy",
                  "provider": "Demo institution",
                  "academicYear": "2026-27",
                  "summary": "Synthetic scholarship policy.",
                  "providerType": "INSTITUTION",
                  "provenance": "DEMO",
                  "sourceTitle": "Demo guideline",
                  "sourceReviewedAt": "2025-01-01",
                  "demoReferenceText": "Income cannot exceed INR 250,000.",
                  "documentRequirementsReviewed": true,
                  "documentRequirements": [],
                  "rulesJson": {
                    "id": "income",
                    "label": "Income at most INR 250,000",
                    "field": "annualFamilyIncome",
                    "operator": "LTE",
                    "value": 250000,
                    "source": {
                      "title": "Demo guideline",
                      "section": "Income",
                      "excerpt": "Income cannot exceed INR 250,000.",
                      "demoReference": true
                    }
                  }
                }
                """);
    }
}
