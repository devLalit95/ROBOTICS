package com.scholarship.backend.catalog;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.scholarship.backend.exception.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class GuidelineService {
    private final GuidelineDocumentRepository documents;
    private final CatalogVersionRepository versions;
    private final CatalogScholarshipRepository scholarships;
    private final ApplicationDraftRepository applications;
    private final GuidelineStorage storage;
    private final GuidelineIngestionClient ingestionClient;

    public record Metadata(UUID id, String displayName, String mimeType, String sha256, long sizeBytes,
                    Integer pageCount, Integer lineCount, GuidelineDocument.IndexStatus indexStatus,
                    Integer chunkCount, String embeddingModel, String indexError, Instant indexedAt,
                    Instant createdAt) {}
    record Upload(Metadata document, boolean created) {}
    record Download(Metadata document, Resource body) {}

    @Transactional
    public Upload upload(UUID versionId, MultipartFile file) {
        UUID parentId = versions.parentId(versionId).orElseThrow(GuidelineService::versionNotFound).getScholarshipId();
        var upload = GuidelineUpload.read(file);
        lockScholarship(parentId);
        var version = requireVersion(versionId);
        requireDraft(version);
        var existing = documents.findByVersionIdAndSha256(versionId, upload.sha256());
        if (existing.isPresent()) return new Upload(metadata(existing.get()), false);
        var document = documents.saveAndFlush(new GuidelineDocument(version, upload.name(), upload.mimeType(),
                storage.write(upload.bytes()), upload.sha256(), upload.bytes().length, upload.pageCount(), upload.lineCount()));
        return new Upload(metadata(document), true);
    }

    public List<Metadata> list(UUID versionId) {
        requireVersion(versionId);
        return metadataForVersion(versionId);
    }

    List<Metadata> metadataForVersion(UUID versionId) {
        return documents.findAllByVersionIdOrderByCreatedAtAscIdAsc(versionId).stream().map(GuidelineService::metadata).toList();
    }

    public List<Metadata> indexedDocuments(UUID versionId) {
        return documents.findAllByVersionIdAndIndexStatusOrderByCreatedAtAscIdAsc(
                versionId, GuidelineDocument.IndexStatus.INDEXED).stream().map(GuidelineService::metadata).toList();
    }

    public Download downloadForAdmin(UUID id) {
        return download(documents.findById(id).orElseThrow(GuidelineService::documentNotFound));
    }

    public Download downloadForReader(UUID id, String email) {
        var document = documents.findById(id).orElseThrow(GuidelineService::documentNotFound);
        var version = document.getVersion();
        if (version.getStatus() != CatalogVersion.Status.PUBLISHED
                && !applications.existsByStudentEmailAndPolicyId(email, version.getId())) {
            throw documentNotFound();
        }
        return download(document);
    }

    @Transactional
    public void remove(UUID id) {
        lockScholarship(documents.scholarshipId(id).orElseThrow(GuidelineService::documentNotFound));
        var document = documents.findById(id).orElseThrow(GuidelineService::documentNotFound);
        requireDraft(document.getVersion());
        boolean referenced = sources(document.getVersion().getDraft()).stream()
                .anyMatch(source -> id.equals(documentId(source)));
        if (referenced) throw new CatalogConflictException("Remove the document citation from the draft before deleting it.");
        delete(List.of(document));
    }

    void discard(CatalogVersion version) {
        delete(documents.findAllByVersionIdOrderByCreatedAtAscIdAsc(version.getId()));
    }

    List<GuidelineDocument> documentsForVersion(UUID versionId) {
        return documents.findAllByVersionIdOrderByCreatedAtAscIdAsc(versionId);
    }

    CatalogDraft copyEvidence(List<GuidelineDocument> originals, CatalogVersion target) {
        if (originals.isEmpty()) return target.getDraft();
        Map<UUID, UUID> replacements = new HashMap<>();
        for (var original : originals) {
            var copy = documents.save(original.copyTo(target));
            replacements.put(original.getId(), copy.getId());
        }
        var draft = target.getDraft().copyEvidence();
        for (JsonNode source : sources(draft)) {
            UUID replacement = replacements.get(documentId(source));
            if (replacement != null) ((ObjectNode) source).put("documentId", replacement.toString());
        }
        return draft;
    }

    Map<UUID, GuidelineDocument> versionDocuments(UUID versionId) {
        return documents.findAllByVersionIdOrderByCreatedAtAscIdAsc(versionId).stream()
                .collect(Collectors.toMap(GuidelineDocument::getId, Function.identity()));
    }

    static void verifyLocator(Map<UUID, GuidelineDocument> owned, JsonNode source) {
        GuidelineDocument document = owned.get(documentId(source));
        if (document == null) throw new IllegalArgumentException("Each document citation must belong to this policy version.");
        if (document.getPageCount() != null) {
            if (!positiveWithin(source.path("page"), document.getPageCount())
                    || source.has("lineStart") || source.has("lineEnd")) {
                throw new IllegalArgumentException("A PDF citation must identify a page within the document.");
            }
        } else {
            JsonNode start = source.path("lineStart");
            JsonNode end = source.path("lineEnd");
            if (!positiveWithin(start, document.getLineCount()) || !positiveWithin(end, document.getLineCount())
                    || start.intValue() > end.intValue() || source.has("page")) {
                throw new IllegalArgumentException("A TXT citation must identify an ordered line range within the document.");
            }
        }
    }

    private static boolean positiveWithin(JsonNode value, int limit) {
        return value.isIntegralNumber() && value.canConvertToInt() && value.intValue() > 0 && value.intValue() <= limit;
    }

    private void delete(List<GuidelineDocument> removed) {
        if (removed.isEmpty()) return;
        Set<UUID> keys = removed.stream().map(GuidelineDocument::getStorageKey).collect(Collectors.toSet());
        List<UUID> ids = removed.stream().map(GuidelineDocument::getId).toList();
        documents.deleteAll(removed);
        documents.flush();
        for (UUID key : keys) {
            if (!documents.existsByStorageKey(key)) storage.deleteAfterCommit(key);
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                for (UUID id : ids) ingestionClient.deleteDocument(id);
            }
        });
    }

    private CatalogVersion requireVersion(UUID id) {
        return versions.findById(id).orElseThrow(GuidelineService::versionNotFound);
    }

    private void lockScholarship(UUID id) {
        scholarships.lockById(id).orElseThrow(GuidelineService::versionNotFound);
    }

    private static void requireDraft(CatalogVersion version) {
        if (version.getStatus() != CatalogVersion.Status.DRAFT) {
            throw new CatalogConflictException("Guidelines can only be changed on a draft.");
        }
    }

    private Download download(GuidelineDocument document) {
        return new Download(metadata(document), storage.read(document.getStorageKey(), document.getSizeBytes()));
    }

    static Metadata metadata(GuidelineDocument document) {
        return new Metadata(document.getId(), document.getDisplayName(), document.getMimeType(), document.getSha256(),
                document.getSizeBytes(), document.getPageCount(), document.getLineCount(), document.getIndexStatus(),
                document.getChunkCount(), document.getEmbeddingModel(), document.getIndexError(),
                document.getIndexedAt(), document.getCreatedAt());
    }

    private static UUID documentId(JsonNode source) {
        if (!source.path("documentId").isTextual()) return null;
        try {
            return UUID.fromString(source.path("documentId").textValue());
        } catch (IllegalArgumentException exception) {
            return null;
        }
    }

    static List<JsonNode> sources(CatalogDraft draft) {
        var sources = new ArrayList<JsonNode>();
        if (draft.rulesJson() != null) collectRuleSources(draft.rulesJson(), sources);
        if (draft.documentRequirements() != null) {
            draft.documentRequirements().forEach(requirement -> sources.add(requirement.path("source")));
        }
        return sources;
    }

    private static void collectRuleSources(JsonNode rule, List<JsonNode> sources) {
        if (rule.has("conditions")) rule.path("conditions").forEach(child -> collectRuleSources(child, sources));
        else sources.add(rule.path("source"));
    }

    private static ResourceNotFoundException documentNotFound() {
        return new ResourceNotFoundException("Guideline document was not found.");
    }

    private static ResourceNotFoundException versionNotFound() {
        return new ResourceNotFoundException("Version was not found.");
    }
}
