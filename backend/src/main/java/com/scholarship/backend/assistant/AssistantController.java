package com.scholarship.backend.assistant;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
@RequestMapping("/api/v1/assistant")
@RequiredArgsConstructor
class AssistantController {
    private final AssistantQueryService assistant;

    @PostMapping("/query")
    AssistantQueryService.AssistantResponse query(
            @Valid @RequestBody AssistantQueryService.QueryRequest request,
            Principal principal) {
        return assistant.query(request, principal.getName());
    }
}
