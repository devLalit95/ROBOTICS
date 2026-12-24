package com.scholarship.backend.catalog;

import com.scholarship.backend.audit.AuditService;
import com.scholarship.backend.exception.ResourceNotFoundException;
import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.util.List;
import java.util.UUID;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.RejectedExecutionException;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
class GuidelineIndexingService {
    private record JobSpec(UUID scholarshipId, UUID versionId, UUID documentId, String sha256,
                           String mimeType, String displayName, UUID storageKey, long sizeBytes) {}

    private final GuidelineDocumentRepository documents;
    private final GuidelineStorage storage;
    private final GuidelineIngestionClient ingestionClient;
    private final TransactionTemplate transactions;
    private final AuditService audit;

    private final ExecutorService executor = new ThreadPoolExecutor(
            1, 2, 30L, TimeUnit.SECONDS, new ArrayBlockingQueue<>(32));

    @EventListener(ApplicationReadyEvent.class)
    void reconcileStaleProcessing() {
        transactions.executeWithoutResult(status -> {
            int updated = documents.failStaleProcessing(
                    GuidelineDocument.IndexStatus.PROCESSING,
                    GuidelineDocument.IndexStatus.FAILED,
                    "Indexing was interrupted by a server restart. Retry indexing.");
            if (updated > 0) {
                log.info("Reconciled {} interrupted guideline indexing job(s) to FAILED.", updated);
            }
        });
    }

    GuidelineService.Metadata requestIndex(UUID documentId) {
        var claimed = transactions.execute(status -> {
            var doc = documents.findById(documentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Guideline document was not found."));
            if (doc.getIndexStatus() == GuidelineDocument.IndexStatus.INDEXED
                    || doc.getIndexStatus() == GuidelineDocument.IndexStatus.PROCESSING) {
                return new ClaimOutcome(false, GuidelineService.metadata(doc));
            }
            int updated = documents.claimForIndexing(
                    documentId,
                    GuidelineDocument.IndexStatus.PROCESSING,
                    List.of(GuidelineDocument.IndexStatus.PENDING, GuidelineDocument.IndexStatus.FAILED));
            var refreshed = documents.findById(documentId)
                    .orElseThrow(() -> new ResourceNotFoundException("Guideline document was not found."));
            return new ClaimOutcome(updated > 0, GuidelineService.metadata(refreshed));
        });

        if (claimed != null && claimed.claimed()) {
            try {
                executor.submit(() -> runJob(documentId));
            } catch (RejectedExecutionException exception) {
                markFailed(documentId, "Indexing queue is busy. Retry shortly.");
                return transactions.execute(status -> documents.findById(documentId)
                        .map(GuidelineService::metadata)
                        .orElse(claimed.metadata()));
            }
        }
        return claimed.metadata();
    }

    void runJob(UUID documentId) {
        try {
            JobSpec spec = transactions.execute(status -> {
                var doc = documents.findById(documentId).orElse(null);
                if (doc == null || doc.getIndexStatus() != GuidelineDocument.IndexStatus.PROCESSING) {
                    return null;
                }
                var version = doc.getVersion();
                return new JobSpec(
                        version.getScholarship().getId(),
                        version.getId(),
                        doc.getId(),
                        doc.getSha256(),
                        doc.getMimeType(),
                        doc.getDisplayName(),
                        doc.getStorageKey(),
                        doc.getSizeBytes());
            });
            if (spec == null) return;

            var resource = storage.read(spec.storageKey(), spec.sizeBytes());
            var result = ingestionClient.ingest(
                    spec.scholarshipId(), spec.versionId(), spec.documentId(),
                    spec.sha256(), spec.mimeType(), spec.displayName(), resource);

            transactions.executeWithoutResult(status -> documents.findById(documentId).ifPresent(doc -> {
                doc.markIndexed(result.chunkCount(), result.embeddingModel());
                documents.save(doc);
            }));
            audit.record(null, "DOCUMENT_INDEXED", "SCHOLARSHIP_DOCUMENT", documentId.toString(),
                    "SUCCESS", "Indexed " + result.chunkCount() + " chunks");
        } catch (GuidelineIngestionClient.IngestionException exception) {
            markFailed(documentId, sanitize(exception.getMessage()));
        } catch (GuidelineHttpException exception) {
            markFailed(documentId, sanitize(exception.getMessage()));
        } catch (Exception exception) {
            log.warn("Unexpected error indexing guideline {}: {}", documentId, exception.getMessage());
            markFailed(documentId, "Guideline indexing failed unexpectedly. Please retry or re-attach the file.");
        }
    }

    private void markFailed(UUID documentId, String message) {
        transactions.executeWithoutResult(status -> documents.findById(documentId).ifPresent(doc -> {
            doc.markFailed(message);
            documents.save(doc);
        }));
        audit.record(null, "DOCUMENT_INDEX_FAILED", "SCHOLARSHIP_DOCUMENT", documentId.toString(),
                "FAILURE", message);
    }

    private static String sanitize(String message) {
        if (message == null || message.isBlank()) return "Guideline indexing failed.";
        return message.length() > 450 ? message.substring(0, 450) : message;
    }

    @PreDestroy
    void shutdown() {
        executor.shutdownNow();
    }

    private record ClaimOutcome(boolean claimed, GuidelineService.Metadata metadata) {}
}
