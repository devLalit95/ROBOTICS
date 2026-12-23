package com.scholarship.backend.audit;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditService {
    public record AuditEventView(UUID id, String actorEmail, String action, String entityType,
                                 String entityId, String status, String detail, Instant createdAt) {}

    private final AuditEventRepository events;

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(String actorEmail, String action, String entityType, String entityId,
                       String status, String detail) {
        try {
            String safeDetail = detail == null ? null : (detail.length() > 480 ? detail.substring(0, 480) : detail);
            events.save(new AuditEvent(actorEmail, action, entityType, entityId, status, safeDetail));
        } catch (Exception exception) {
            log.warn("Could not persist audit event action={}: {}", action, exception.getMessage());
        }
    }

    @Transactional(readOnly = true)
    public List<AuditEventView> recent() {
        return events.findTop25ByOrderByCreatedAtDescIdDesc().stream()
                .map(e -> new AuditEventView(e.getId(), e.getActorEmail(), e.getAction(), e.getEntityType(),
                        e.getEntityId(), e.getStatus(), e.getDetail(), e.getCreatedAt()))
                .toList();
    }
}
