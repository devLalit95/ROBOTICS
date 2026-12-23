package com.scholarship.backend.catalog;

import com.scholarship.backend.exception.BadRequestException;
import com.scholarship.backend.exception.ResourceNotFoundException;
import com.scholarship.backend.exception.UnauthorizedException;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.orm.ObjectOptimisticLockingFailureException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@RestControllerAdvice(assignableTypes = {AdminCatalogController.class, StudentCatalogController.class,
        ApplicationPreparationController.class, GuidelineController.class})
@Order(Ordered.HIGHEST_PRECEDENCE)
class CatalogExceptionHandler {
    record Error(String code, String message, Map<String, String> fieldErrors, UUID requestId) {}

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Error> invalidFields(MethodArgumentNotValidException exception) {
        Map<String, String> fields = new LinkedHashMap<>();
        exception.getBindingResult().getFieldErrors().forEach(field ->
                fields.putIfAbsent(field.getField(), field.getDefaultMessage()));
        return ResponseEntity.badRequest().body(new Error("VALIDATION_ERROR", "Check the supplied fields.",
                fields, UUID.randomUUID()));
    }

    @ExceptionHandler({HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class,
            org.springframework.web.bind.MissingServletRequestParameterException.class,
            org.springframework.web.multipart.support.MissingServletRequestPartException.class})
    ResponseEntity<Error> invalidRequest(Exception exception) {
        return error(HttpStatus.BAD_REQUEST, "INVALID_REQUEST", "Check the request format and parameters.");
    }

    @ExceptionHandler(GuidelineHttpException.class)
    ResponseEntity<Error> guidelineFailure(GuidelineHttpException exception) {
        return error(exception.getStatus(), exception.getStatus().name(), exception.getMessage());
    }

    @ExceptionHandler(BadRequestException.class)
    ResponseEntity<Error> badRequest(BadRequestException exception) {
        return error(HttpStatus.BAD_REQUEST, "VALIDATION_ERROR", exception.getMessage());
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    ResponseEntity<Error> notFound(ResourceNotFoundException exception) {
        return error(HttpStatus.NOT_FOUND, "NOT_FOUND", exception.getMessage());
    }

    @ExceptionHandler(UnauthorizedException.class)
    ResponseEntity<Error> unauthorized(UnauthorizedException exception) {
        return error(HttpStatus.UNAUTHORIZED, "UNAUTHORIZED", exception.getMessage());
    }

    @ExceptionHandler(CatalogConflictException.class)
    ResponseEntity<Error> conflict(CatalogConflictException exception) {
        return error(HttpStatus.CONFLICT, "CONFLICT", exception.getMessage());
    }

    @ExceptionHandler(ObjectOptimisticLockingFailureException.class)
    ResponseEntity<Error> concurrentChange(ObjectOptimisticLockingFailureException exception) {
        return error(HttpStatus.CONFLICT, "CONFLICT", "Version changed. Reload it and try again.");
    }

    private static ResponseEntity<Error> error(HttpStatus status, String code, String message) {
        return ResponseEntity.status(status).body(new Error(code, message, Map.of(), UUID.randomUUID()));
    }
}
