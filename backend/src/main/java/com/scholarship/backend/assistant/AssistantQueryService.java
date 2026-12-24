package com.scholarship.backend.assistant;

import com.fasterxml.jackson.databind.JsonNode;
import com.scholarship.backend.catalog.CatalogService;
import com.scholarship.backend.catalog.GuidelineService;
import com.scholarship.backend.catalog.StudentEligibilityService;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.function.Function;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AssistantQueryService {
    private static final Pattern EMAIL_PATTERN = Pattern.compile("[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}");
    private static final Pattern AADHAAR_PATTERN = Pattern.compile("\\b\\d{4}[\\s-]?\\d{4}[\\s-]?\\d{4}\\b");
    private static final Pattern PHONE_PATTERN = Pattern.compile("\\b(?:\\+91[\\s-]?)?[6-9]\\d{9}\\b");

    public enum Intent { AUTO, SEARCH, ELIGIBILITY, DEADLINES, DOCUMENTS, BENEFITS, GUIDELINE_QA, UNKNOWN }
    public enum Mode { STRUCTURED, GROUNDED_ANSWER, EXCERPTS_ONLY, INSUFFICIENT_EVIDENCE, CLARIFICATION }

    public record QueryRequest(
            @NotBlank @Size(max = 1000) String question,
            Intent intent,
            UUID versionId,
            StudentEligibilityService.ApplicationType applicationType) {}

    public record Citation(UUID documentId, String documentTitle, Integer page,
                           Integer lineStart, Integer lineEnd, String chunkId, String excerpt) {}

    public record AssistantResponse(
            Intent intent,
            Mode mode,
            String answer,
            List<Citation> citations,
            List<CatalogService.Summary> scholarships,
            StudentEligibilityService.StudentEvaluation eligibility,
            String warning) {}

    private final CatalogService catalog;
    private final StudentEligibilityService eligibility;
    private final GuidelineService guidelines;
    private final GuidelineRetrievalClient retrievalClient;

    public AssistantResponse query(QueryRequest request, String studentEmail) {
        String sanitizedQuestion = redactPii(request.question().strip());
        Intent resolvedIntent = resolveIntent(request.intent(), sanitizedQuestion, request.versionId() != null);

        CatalogService.Detail selected = null;
        if (request.versionId() != null) {
            var maybePublished = catalog.publishedVersion(request.versionId());
            if (maybePublished.isEmpty()) {
                log.info("Assistant query rejected non-current version intent={} mode=CLARIFICATION", resolvedIntent);
                return new AssistantResponse(
                        resolvedIntent,
                        Mode.CLARIFICATION,
                        "The selected scholarship policy is no longer current or has been archived. Please select a current published scholarship.",
                        List.of(),
                        List.of(),
                        null,
                        "Selected scholarship version is not currently published.");
            }
            selected = maybePublished.get();
        }

        AssistantResponse response = switch (resolvedIntent) {
            case SEARCH -> handleSearch(sanitizedQuestion);
            case ELIGIBILITY -> handleEligibility(selected, request.applicationType(), studentEmail);
            case DEADLINES -> handleDeadlines(selected);
            case DOCUMENTS -> handleDocuments(selected);
            case BENEFITS -> handleBenefits(selected);
            case GUIDELINE_QA -> handleGuidelineQa(sanitizedQuestion, selected);
            case UNKNOWN, AUTO -> handleClarification();
        };

        log.info("Assistant query completed intent={} mode={} hasVersion={}",
                response.intent(), response.mode(), selected != null);
        return response;
    }

    private AssistantResponse handleSearch(String question) {
        String term = extractSearchTerm(question);
        var page = catalog.catalog(term, 0, 5);
        if (page.items().isEmpty() && !term.isBlank()) {
            page = catalog.catalog("", 0, 5);
        }
        String answer = page.items().isEmpty()
                ? "No published scholarships are currently available in the catalog."
                : "Found " + page.totalElements() + " published scholarship(s). Showing the top " + page.items().size() + ":";
        return new AssistantResponse(Intent.SEARCH, Mode.STRUCTURED, answer, List.of(), page.items(), null, null);
    }

    private AssistantResponse handleEligibility(CatalogService.Detail selected,
                                                StudentEligibilityService.ApplicationType applicationType,
                                                String studentEmail) {
        if (selected == null) {
            return clarifyScholarship(Intent.ELIGIBILITY,
                    "Please select a scholarship first so I can run the official eligibility check.");
        }
        var type = applicationType != null ? applicationType : StudentEligibilityService.ApplicationType.FRESH;
        var evaluation = eligibility.evaluate(selected.versionId(), type, studentEmail);
        String answer = "Eligibility for " + selected.policy().title() + " (" + type + "): "
                + evaluation.eligibilityStatus() + ". Application window: " + evaluation.availability() + ".";
        return new AssistantResponse(
                Intent.ELIGIBILITY,
                Mode.STRUCTURED,
                answer,
                List.of(),
                List.of(),
                evaluation,
                null);
    }

    private AssistantResponse handleDeadlines(CatalogService.Detail selected) {
        if (selected != null) {
            var policy = selected.policy();
            String start = policy.startDate() != null ? policy.startDate().toString() : "Unknown";
            String deadline = policy.deadline() != null ? policy.deadline().toString() : "Unknown";
            String answer = policy.title() + " (" + policy.academicYear() + ") — Availability: "
                    + selected.availability() + ". Opens: " + start + ". Deadline: " + deadline + ".";
            return new AssistantResponse(Intent.DEADLINES, Mode.STRUCTURED, answer, List.of(), List.of(), null, null);
        }
        var page = catalog.catalog("", 0, 5);
        String answer = page.items().isEmpty()
                ? "No published scholarship deadlines are currently available."
                : "Here are the current published scholarships and their deadlines:";
        return new AssistantResponse(Intent.DEADLINES, Mode.STRUCTURED, answer, List.of(), page.items(), null, null);
    }

    private AssistantResponse handleDocuments(CatalogService.Detail selected) {
        if (selected == null) {
            return clarifyScholarship(Intent.DOCUMENTS,
                    "Please select a scholarship to view its verified required document list.");
        }
        JsonNode reqs = selected.policy().documentRequirements();
        if (reqs == null || !reqs.isArray() || reqs.isEmpty()) {
            return new AssistantResponse(
                    Intent.DOCUMENTS,
                    Mode.STRUCTURED,
                    "No specific document requirements are listed for " + selected.policy().title() + ".",
                    List.of(),
                    List.of(),
                    null,
                    null);
        }
        List<String> lines = new ArrayList<>();
        for (JsonNode req : reqs) {
            String label = req.path("label").asText(req.path("documentTypeCode").asText("Document"));
            boolean required = req.path("required").asBoolean(true);
            lines.add("- " + label + (required ? " (Required)" : " (Optional)"));
        }
        String answer = "Verified document requirements for " + selected.policy().title() + ":\n" + String.join("\n", lines);
        return new AssistantResponse(Intent.DOCUMENTS, Mode.STRUCTURED, answer, List.of(), List.of(), null, null);
    }

    private AssistantResponse handleBenefits(CatalogService.Detail selected) {
        if (selected == null) {
            return clarifyScholarship(Intent.BENEFITS,
                    "Please select a scholarship to check its stored benefit details.");
        }
        String benefit = selected.policy().benefitText();
        String answer = (benefit == null || benefit.isBlank())
                ? "Benefit amount/details are not specified for " + selected.policy().title() + "."
                : "Benefit details for " + selected.policy().title() + ": " + benefit;
        return new AssistantResponse(Intent.BENEFITS, Mode.STRUCTURED, answer, List.of(), List.of(), null, null);
    }

    private AssistantResponse handleGuidelineQa(String question, CatalogService.Detail selected) {
        if (selected == null) {
            return clarifyScholarship(Intent.GUIDELINE_QA,
                    "Please select a scholarship so I can search its approved guideline documents.");
        }
        List<GuidelineService.Metadata> indexed = guidelines.indexedDocuments(selected.versionId());
        if (indexed.isEmpty()) {
            String sourceHint = selected.policy().sourceUrl() != null
                    ? " Refer to the official source: " + selected.policy().sourceUrl()
                    : "";
            return new AssistantResponse(
                    Intent.GUIDELINE_QA,
                    Mode.INSUFFICIENT_EVIDENCE,
                    "No indexed AI guideline documents are available yet for " + selected.policy().title() + "." + sourceHint,
                    List.of(),
                    List.of(),
                    null,
                    "AI evidence not indexed yet for this policy version.");
        }

        Map<UUID, GuidelineService.Metadata> allowlist = indexed.stream()
                .collect(Collectors.toMap(GuidelineService.Metadata::id, Function.identity()));
        List<UUID> allowedIds = indexed.stream().map(GuidelineService.Metadata::id).toList();

        try {
            var result = retrievalClient.retrieve(question, selected.versionId(), allowedIds, 5);
            List<Citation> citations = new ArrayList<>();
            if (result.chunks() != null) {
                for (var chunk : result.chunks()) {
                    UUID docId = parseUuid(chunk.documentId());
                    if (docId == null || !allowlist.containsKey(docId)) continue;
                    var doc = allowlist.get(docId);
                    citations.add(new Citation(
                            docId,
                            doc.displayName(),
                            chunk.page(),
                            chunk.lineStart(),
                            chunk.lineEnd(),
                            chunk.chunkId(),
                            chunk.text()));
                }
            }

            if (citations.isEmpty() || "INSUFFICIENT_EVIDENCE".equals(result.mode())) {
                return new AssistantResponse(
                        Intent.GUIDELINE_QA,
                        Mode.INSUFFICIENT_EVIDENCE,
                        "I could not find sufficient evidence in the approved guideline documents for " + selected.policy().title() + ".",
                        List.of(),
                        List.of(),
                        null,
                        result.warning());
            }

            var citedIds = result.citedChunkIds() == null ? List.<String>of()
                    : result.citedChunkIds().stream().distinct().toList();
            var cited = citations.stream().filter(citation -> citedIds.contains(citation.chunkId())).toList();
            if ("GROUNDED_ANSWER".equals(result.mode()) && result.answer() != null && !result.answer().isBlank()
                    && !cited.isEmpty() && cited.size() == citedIds.size()) {
                return new AssistantResponse(
                        Intent.GUIDELINE_QA,
                        Mode.GROUNDED_ANSWER,
                        result.answer(),
                        cited,
                        List.of(),
                        null,
                        result.warning());
            }

            return new AssistantResponse(
                    Intent.GUIDELINE_QA,
                    Mode.EXCERPTS_ONLY,
                    "Here are the relevant excerpts from the approved guideline documents for " + selected.policy().title() + ":",
                    citations,
                    List.of(),
                    null,
                    result.warning());
        } catch (GuidelineRetrievalClient.RetrievalException exception) {
            return new AssistantResponse(
                    Intent.GUIDELINE_QA,
                    Mode.INSUFFICIENT_EVIDENCE,
                    "Guideline retrieval is currently unavailable for " + selected.policy().title() + ".",
                    List.of(),
                    List.of(),
                    null,
                    exception.getMessage());
        }
    }

    private AssistantResponse handleClarification() {
        return new AssistantResponse(
                Intent.UNKNOWN,
                Mode.CLARIFICATION,
                "I can help you search published scholarships, check your official eligibility, view deadlines, list required documents, or search approved guideline documents. Choose a quick action or select a scholarship to get started.",
                List.of(),
                List.of(),
                null,
                null);
    }

    private static AssistantResponse clarifyScholarship(Intent intent, String message) {
        return new AssistantResponse(intent, Mode.CLARIFICATION, message, List.of(), List.of(), null, null);
    }

    static Intent resolveIntent(Intent requested, String question, boolean hasVersion) {
        if (requested != null && requested != Intent.AUTO) {
            return requested;
        }
        String q = question.toLowerCase(Locale.ROOT);
        if (containsAny(q, "eligible", "eligibility", "qualify", "criteria check")) {
            return Intent.ELIGIBILITY;
        }
        if (containsAny(q, "deadline", "last date", "closing", "when does", "open date", "window")) {
            return Intent.DEADLINES;
        }
        if (containsAny(q, "document", "certificate", "checklist", "upload", "required paper")) {
            return Intent.DOCUMENTS;
        }
        if (containsAny(q, "benefit", "stipend", "amount", "scholarship money", "award")) {
            return Intent.BENEFITS;
        }
        if (containsAny(q, "find", "search", "recommend", "list scholarship", "available scholarship", "which scholarship")) {
            return Intent.SEARCH;
        }
        if (hasVersion && containsAny(q, "guideline", "policy", "rule", "explain", "what", "how", "why", "income", "marks")) {
            return Intent.GUIDELINE_QA;
        }
        return Intent.UNKNOWN;
    }

    static String redactPii(String input) {
        String out = EMAIL_PATTERN.matcher(input).replaceAll("[REDACTED_EMAIL]");
        out = AADHAAR_PATTERN.matcher(out).replaceAll("[REDACTED_ID]");
        out = PHONE_PATTERN.matcher(out).replaceAll("[REDACTED_PHONE]");
        return out;
    }

    private static String extractSearchTerm(String question) {
        String cleaned = question.replaceAll("[^A-Za-z0-9\\s-]", " ").trim();
        for (String word : cleaned.split("\\s+")) {
            String lower = word.toLowerCase(Locale.ROOT);
            if (lower.length() >= 3 && !List.of("find", "search", "for", "the", "are", "what", "which", "scholarships", "scholarship", "available", "recommend", "show", "me").contains(lower)) {
                return word;
            }
        }
        return "";
    }

    private static boolean containsAny(String text, String... keywords) {
        for (String kw : keywords) {
            if (text.contains(kw)) return true;
        }
        return false;
    }

    private static UUID parseUuid(String raw) {
        if (raw == null) return null;
        try {
            return UUID.fromString(raw);
        } catch (IllegalArgumentException exception) {
            return null;
        }
    }
}
