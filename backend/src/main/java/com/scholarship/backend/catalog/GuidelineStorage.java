package com.scholarship.backend.catalog;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.nio.file.attribute.FileAttribute;
import java.nio.file.attribute.PosixFilePermissions;
import java.util.UUID;

@Component
@Slf4j
class GuidelineStorage {
    private final Path root;

    GuidelineStorage(@Value("${guidelines.storage.directory:./data/guidelines}") Path root) {
        this.root = root.toAbsolutePath().normalize();
    }

    UUID write(byte[] bytes) {
        UUID key = UUID.randomUUID();
        Path file = file(key);
        try {
            Files.createDirectories(root, permissions("rwx------"));
            // Claim the generated filename before registering cleanup for a partial write or rollback.
            Files.createFile(file, permissions("rw-------"));
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCompletion(int status) {
                    if (status == STATUS_ROLLED_BACK) remove(file);
                }
            });
            Files.write(file, bytes, StandardOpenOption.WRITE);
            return key;
        } catch (IOException exception) {
            throw unavailable();
        }
    }

    Resource read(UUID key, long expectedLength) {
        Path file = file(key);
        try {
            if (!Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS) || Files.size(file) != expectedLength) {
                throw unavailable();
            }
            return new FileSystemResource(file);
        } catch (IOException exception) {
            throw unavailable();
        }
    }

    void deleteAfterCommit(UUID key) {
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                remove(file(key));
            }
        });
    }

    private Path file(UUID key) {
        return root.resolve(key + ".guideline");
    }

    private FileAttribute<?>[] permissions(String mode) {
        if (!root.getFileSystem().supportedFileAttributeViews().contains("posix")) return new FileAttribute<?>[0];
        return new FileAttribute<?>[]{PosixFilePermissions.asFileAttribute(PosixFilePermissions.fromString(mode))};
    }

    private static void remove(Path file) {
        try {
            Files.deleteIfExists(file);
        } catch (IOException exception) {
            log.warn("Could not clean up a private guideline file.");
        }
    }

    private static GuidelineHttpException unavailable() {
        return new GuidelineHttpException(HttpStatus.SERVICE_UNAVAILABLE, "Guideline storage is temporarily unavailable.");
    }
}
