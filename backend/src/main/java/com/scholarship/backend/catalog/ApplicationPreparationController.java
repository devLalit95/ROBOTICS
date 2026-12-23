package com.scholarship.backend.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/applications")
@RequiredArgsConstructor
class ApplicationPreparationController {
    private final ApplicationPreparationService applications;

    record Create(@NotNull UUID versionId, @NotNull StudentEligibilityService.ApplicationType applicationType) {}
    record ChecklistUpdate(@NotNull ApplicationChecklistItem.Availability availability) {}
    record StatusUpdate(@NotNull ApplicationDraft.Status status) {}

    @PostMapping
    ResponseEntity<ApplicationPreparationService.Detail> create(Principal principal, @Valid @RequestBody Create request) {
        var creation = applications.create(principal.getName(), request.versionId(), request.applicationType());
        return ResponseEntity.status(creation.created() ? HttpStatus.CREATED : HttpStatus.OK).body(creation.draft());
    }

    @GetMapping
    CatalogService.ListPage<ApplicationPreparationService.Summary> list(Principal principal,
            @RequestParam(required = false) ApplicationDraft.Status status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return applications.list(principal.getName(), status, page, size);
    }

    @GetMapping("/{id}")
    ApplicationPreparationService.Detail get(Principal principal, @PathVariable UUID id) {
        return applications.get(principal.getName(), id);
    }

    @PatchMapping("/{id}/checklist/{itemId}")
    ApplicationPreparationService.Detail updateChecklist(Principal principal, @PathVariable UUID id,
            @PathVariable UUID itemId, @Valid @RequestBody ChecklistUpdate request) {
        return applications.updateChecklist(principal.getName(), id, itemId, request.availability());
    }

    @PatchMapping("/{id}/status")
    ApplicationPreparationService.Detail changeStatus(Principal principal, @PathVariable UUID id,
            @Valid @RequestBody StatusUpdate request) {
        return applications.changeStatus(principal.getName(), id, request.status());
    }

    @GetMapping("/{id}/guideline")
    ApplicationPreparationService.Guideline guideline(Principal principal, @PathVariable UUID id) {
        return applications.guideline(principal.getName(), id);
    }
}
