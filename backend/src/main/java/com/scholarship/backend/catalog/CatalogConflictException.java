package com.scholarship.backend.catalog;

final class CatalogConflictException extends RuntimeException {
    CatalogConflictException(String message) {
        super(message);
    }
}
