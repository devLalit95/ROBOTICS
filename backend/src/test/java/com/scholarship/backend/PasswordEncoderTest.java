package com.scholarship.backend;

import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;

class PasswordEncoderTest {

    private final PasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    @Test
    void testPasswordHashing() {
        String rawPassword = "testPassword123";
        String hashedPassword = passwordEncoder.encode(rawPassword);

        // Verify that the hashed password is not the same as the raw password
        assertNotEquals(rawPassword, hashedPassword);

        // Verify that the hashed password starts with $2a$ or $2b$ (BCrypt prefix)
        assertTrue(hashedPassword.startsWith("$2a$") || hashedPassword.startsWith("$2b$"));
    }

    @Test
    void testPasswordVerification() {
        String rawPassword = "testPassword123";
        String hashedPassword = passwordEncoder.encode(rawPassword);

        // Verify that the password can be verified correctly
        assertTrue(passwordEncoder.matches(rawPassword, hashedPassword));

        // Verify that incorrect password is rejected
        assertFalse(passwordEncoder.matches("wrongPassword", hashedPassword));
    }

    @Test
    void testDifferentHashesForSamePassword() {
        String rawPassword = "testPassword123";
        String hash1 = passwordEncoder.encode(rawPassword);
        String hash2 = passwordEncoder.encode(rawPassword);

        // BCrypt generates different hashes for the same password due to salt
        assertNotEquals(hash1, hash2);

        // But both should verify correctly
        assertTrue(passwordEncoder.matches(rawPassword, hash1));
        assertTrue(passwordEncoder.matches(rawPassword, hash2));
    }

    @Test
    void testEmptyPassword() {
        String rawPassword = "";
        String hashedPassword = passwordEncoder.encode(rawPassword);

        // Empty password should still be hashed
        assertNotEquals(rawPassword, hashedPassword);
        assertTrue(passwordEncoder.matches(rawPassword, hashedPassword));
    }

    @Test
    void testPasswordLength() {
        String shortPassword = "12345";
        String longPassword = "a".repeat(100);

        String shortHash = passwordEncoder.encode(shortPassword);
        String longHash = passwordEncoder.encode(longPassword);

        // Both should hash and verify correctly
        assertTrue(passwordEncoder.matches(shortPassword, shortHash));
        assertTrue(passwordEncoder.matches(longPassword, longHash));
    }
}