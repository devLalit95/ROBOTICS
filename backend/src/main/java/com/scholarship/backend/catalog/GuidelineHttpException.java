package com.scholarship.backend.catalog;

import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
final class GuidelineHttpException extends RuntimeException {
    private final HttpStatus status;

    GuidelineHttpException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }
}
