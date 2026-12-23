package com.scholarship.backend.catalog;

import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
class GuidelineController {
    private final GuidelineService guidelines;
    private final GuidelineIndexingService indexing;

    @PostMapping(path = "/admin/versions/{versionId}/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    ResponseEntity<GuidelineService.Metadata> upload(@PathVariable UUID versionId, @RequestPart("file") MultipartFile file) {
        var upload = guidelines.upload(versionId, file);
        return ResponseEntity.status(upload.created() ? HttpStatus.CREATED : HttpStatus.OK).body(upload.document());
    }

    @GetMapping("/admin/versions/{versionId}/documents")
    List<GuidelineService.Metadata> list(@PathVariable UUID versionId) {
        return guidelines.list(versionId);
    }

    @GetMapping("/admin/documents/{id}/download")
    ResponseEntity<Resource> adminDownload(@PathVariable UUID id) {
        return attachment(guidelines.downloadForAdmin(id));
    }

    @GetMapping("/documents/{id}/download")
    ResponseEntity<Resource> download(@PathVariable UUID id, Principal principal) {
        return attachment(guidelines.downloadForReader(id, principal.getName()));
    }

    @PostMapping("/admin/documents/{id}/index")
    ResponseEntity<GuidelineService.Metadata> index(@PathVariable UUID id) {
        var metadata = indexing.requestIndex(id);
        var status = metadata.indexStatus() == GuidelineDocument.IndexStatus.PROCESSING
                ? HttpStatus.ACCEPTED : HttpStatus.OK;
        return ResponseEntity.status(status).body(metadata);
    }

    @DeleteMapping("/admin/documents/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable UUID id) {
        guidelines.remove(id);
    }

    private static ResponseEntity<Resource> attachment(GuidelineService.Download download) {
        var metadata = download.document();
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename(metadata.displayName(), StandardCharsets.UTF_8).build().toString())
                .contentType(MediaType.parseMediaType(metadata.mimeType()))
                .contentLength(metadata.sizeBytes())
                .body(download.body());
    }
}
