package com.scholarship.backend.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
class StudentCatalogController {
    private final CatalogService catalog;

    record EvaluationRequest(@NotNull UUID versionId, CatalogService.ApplicationType applicationType) {}

    @GetMapping("/scholarships")
    CatalogService.ListPage<CatalogService.Summary> list(
            @RequestParam(defaultValue = "") String q, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return catalog.catalog(q, page, size);
    }

    @GetMapping("/scholarships/{id}")
    CatalogService.Detail detail(@PathVariable UUID id) {
        return catalog.current(id);
    }

    @PostMapping("/eligibility/evaluate")
    CatalogService.StudentEvaluation evaluate(@Valid @RequestBody EvaluationRequest request, Principal principal) {
        return catalog.evaluate(request.versionId(), request.applicationType(), principal.getName());
    }
}
