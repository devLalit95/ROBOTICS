package com.scholarship.backend.catalog;

import com.fasterxml.jackson.databind.JsonNode;
import com.scholarship.backend.audit.AuditService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.PositiveOrZero;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
class AdminCatalogController {
    private final CatalogService catalog;
    private final AuditService audit;

    record Create(
            @NotNull @Pattern(regexp = "[a-z0-9]+(?:-[a-z0-9]+)*") @jakarta.validation.constraints.Size(max = 180)
            String slug, @NotNull @Valid CatalogDraft draft) {}
    record NewDraft(UUID cloneVersionId, @Valid CatalogDraft draft) {}
    record Edit(@NotNull @PositiveOrZero Long lockVersion, @NotNull @Valid CatalogDraft draft) {}
    record Lock(@NotNull @PositiveOrZero Long lockVersion) {}
    record Preview(@NotNull JsonNode syntheticProfile) {}
    record PreviewResult(boolean synthetic, com.scholarship.backend.eligibility.EligibilityEngine.Evaluation evaluation) {}

    @GetMapping("/scholarships")
    CatalogService.ListPage<CatalogService.VersionView> list(
            @RequestParam(required = false) CatalogVersion.Status status, @RequestParam(defaultValue = "") String q,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return catalog.adminList(status, q, page, size);
    }

    @PostMapping("/scholarships")
    @ResponseStatus(HttpStatus.CREATED)
    CatalogService.VersionView create(@Valid @RequestBody Create request, Principal principal) {
        var view = catalog.create(request.slug(), request.draft());
        audit.record(principal.getName(), "SCHOLARSHIP_CREATED", "SCHOLARSHIP_VERSION",
                view.id().toString(), "SUCCESS", "Created " + request.slug());
        return view;
    }

    @PostMapping("/scholarships/{id}/versions")
    @ResponseStatus(HttpStatus.CREATED)
    CatalogService.VersionView newDraft(@PathVariable UUID id, @Valid @RequestBody NewDraft request, Principal principal) {
        var view = catalog.newDraft(id, request.cloneVersionId(), request.draft());
        audit.record(principal.getName(), "VERSION_DRAFT_CREATED", "SCHOLARSHIP_VERSION",
                view.id().toString(), "SUCCESS", "Created revision " + view.revision());
        return view;
    }

    @GetMapping("/versions/{id}")
    CatalogService.VersionView version(@PathVariable UUID id) {
        return catalog.get(id);
    }

    @PutMapping("/versions/{id}")
    CatalogService.VersionView update(@PathVariable UUID id, @Valid @RequestBody Edit request, Principal principal) {
        var view = catalog.update(id, request.lockVersion(), request.draft());
        audit.record(principal.getName(), "VERSION_UPDATED", "SCHOLARSHIP_VERSION",
                id.toString(), "SUCCESS", "Updated draft revision " + view.revision());
        return view;
    }

    @PostMapping("/versions/{id}/validate")
    CatalogService.Validation validate(@PathVariable UUID id) {
        return catalog.validate(id);
    }

    @PostMapping("/versions/{id}/preview")
    PreviewResult preview(@PathVariable UUID id, @Valid @RequestBody Preview request) {
        return new PreviewResult(true, catalog.preview(id, request.syntheticProfile()));
    }

    @PostMapping("/versions/{id}/publish")
    CatalogService.VersionView publish(@PathVariable UUID id, @Valid @RequestBody Lock request, Principal principal) {
        var view = catalog.publish(id, request.lockVersion(), principal.getName());
        audit.record(principal.getName(), "VERSION_PUBLISHED", "SCHOLARSHIP_VERSION",
                id.toString(), "SUCCESS", "Published " + view.slug() + " rev " + view.revision());
        return view;
    }

    @PostMapping("/versions/{id}/archive")
    CatalogService.VersionView archive(@PathVariable UUID id, @Valid @RequestBody Lock request, Principal principal) {
        var view = catalog.archive(id, request.lockVersion());
        audit.record(principal.getName(), "VERSION_ARCHIVED", "SCHOLARSHIP_VERSION",
                id.toString(), "SUCCESS", "Archived " + view.slug() + " rev " + view.revision());
        return view;
    }

    @DeleteMapping("/versions/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void discard(@PathVariable UUID id, @RequestParam long lockVersion, Principal principal) {
        catalog.discard(id, lockVersion);
        audit.record(principal.getName(), "VERSION_DISCARDED", "SCHOLARSHIP_VERSION",
                id.toString(), "SUCCESS", "Discarded draft version");
    }
}
