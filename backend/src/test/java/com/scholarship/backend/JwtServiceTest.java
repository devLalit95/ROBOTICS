package com.scholarship.backend;

import com.scholarship.backend.entity.User;
import com.scholarship.backend.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private User testUser;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService();
        
        // Set the secret key and expiration times using reflection
        ReflectionTestUtils.setField(jwtService, "secret", "testSecretKeyForTesting12345678901234567890");
        ReflectionTestUtils.setField(jwtService, "jwtExpiration", 3600000L); // 1 hour
        ReflectionTestUtils.setField(jwtService, "refreshExpiration", 604800000L); // 7 days

        // Create a test user
        testUser = User.builder()
                .id(1L)
                .email("test@example.com")
                .name("Test User")
                .password("hashedPassword")
                .role(User.Role.STUDENT)
                .status(true)
                .build();
    }

    @Test
    void testGenerateToken() {
        String token = jwtService.generateToken(testUser);

        assertNotNull(token);
        assertFalse(token.isEmpty());
        assertTrue(token.split("\\.").length == 3); // JWT has 3 parts
    }

    @Test
    void testExtractUsername() {
        String token = jwtService.generateToken(testUser);
        String extractedUsername = jwtService.extractUsername(token);

        assertEquals(testUser.getEmail(), extractedUsername);
    }

    @Test
    void testValidateToken() {
        String token = jwtService.generateToken(testUser);
        boolean isValid = jwtService.isTokenValid(token, testUser);

        assertTrue(isValid);
    }

    @Test
    void testInvalidToken() {
        String invalidToken = "invalid.token.here";
        boolean isValid = jwtService.isTokenValid(invalidToken, testUser);

        assertFalse(isValid);
    }

    @Test
    void testTokenWithWrongUser() {
        String token = jwtService.generateToken(testUser);
        
        User differentUser = User.builder()
                .id(2L)
                .email("different@example.com")
                .name("Different User")
                .password("hashedPassword")
                .role(User.Role.ADMIN)
                .status(true)
                .build();

        boolean isValid = jwtService.isTokenValid(token, differentUser);

        assertFalse(isValid);
    }

    @Test
    void testGenerateRefreshToken() {
        String refreshToken = jwtService.generateRefreshToken(testUser);

        assertNotNull(refreshToken);
        assertFalse(refreshToken.isEmpty());
        assertTrue(refreshToken.split("\\.").length == 3);
    }

    @Test
    void testRefreshTokenValidation() {
        String refreshToken = jwtService.generateRefreshToken(testUser);
        boolean isValid = jwtService.isTokenValid(refreshToken, testUser);

        assertTrue(isValid);
    }

    @Test
    void testExtractUsernameFromRefreshToken() {
        String refreshToken = jwtService.generateRefreshToken(testUser);
        String extractedUsername = jwtService.extractUsername(refreshToken);

        assertEquals(testUser.getEmail(), extractedUsername);
    }

    @Test
    void testTokenExpiration() {
        // Set a very short expiration time for testing
        ReflectionTestUtils.setField(jwtService, "jwtExpiration", 1L); // 1 millisecond

        String token = jwtService.generateToken(testUser);

        try {
            Thread.sleep(10); // Wait for token to expire
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }

        boolean isValid = jwtService.isTokenValid(token, testUser);
        assertFalse(isValid);
    }
}