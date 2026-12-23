package com.scholarship.backend.catalog;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
class StudentCatalogController {
    private final CatalogService catalog;
    private final SavedScholarshipService bookmarks;
    private final StudentEligibilityService eligibility;

    record EvaluationRequest(@NotNull UUID versionId, StudentEligibilityService.ApplicationType applicationType) {}

    @GetMapping("/scholarships")
    CatalogService.ListPage<CatalogService.Summary> list(
            @RequestParam(defaultValue = "") String q, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return catalog.catalog(q, page, size);
    }

    @GetMapping("/scholarships/{id}")
    CatalogService.Detail detail(@PathVariable UUID id, Principal principal) {
        return catalog.current(id, principal.getName());
    }

    @PostMapping("/eligibility/evaluate")
    StudentEligibilityService.StudentEvaluation evaluate(@Valid @RequestBody EvaluationRequest request, Principal principal) {
        return eligibility.evaluate(request.versionId(), request.applicationType(), principal.getName());
    }

    @GetMapping("/recommendations")
    CatalogService.ListPage<StudentEligibilityService.Recommendation> recommendations(Principal principal,
            @RequestParam(defaultValue = "false") boolean includeClosed,
            @RequestParam(defaultValue = "false") boolean includeUnknown,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return eligibility.recommend(principal.getName(), includeClosed, includeUnknown, page, size);
    }

    @GetMapping("/saved")
    CatalogService.ListPage<SavedScholarshipService.SavedItem> saved(
            Principal principal, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return bookmarks.list(principal.getName(), page, size);
    }

    @PutMapping("/saved/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void save(@PathVariable UUID id, Principal principal) {
        bookmarks.save(principal.getName(), id);
    }

    @DeleteMapping("/saved/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable UUID id, Principal principal) {
        bookmarks.remove(principal.getName(), id);
    }
}
