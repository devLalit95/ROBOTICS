package com.scholarship.backend.service;

import com.scholarship.backend.dto.ForgotPasswordRequest;
import com.scholarship.backend.dto.ResetPasswordRequest;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class PasswordService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // In a production environment, this should be stored in a database or cache
    // For the prototype, we'll use an in-memory map with expiration
    private final Map<String, ResetTokenData> resetTokens = new ConcurrentHashMap<>();
    private static final long TOKEN_EXPIRY_MINUTES = 30;

    private static class ResetTokenData {
        Long userId;
        LocalDateTime expiryTime;

        ResetTokenData(Long userId, LocalDateTime expiryTime) {
            this.userId = userId;
            this.expiryTime = expiryTime;
        }
    }

    @Transactional
    public String initiatePasswordReset(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Generate reset token
        String resetToken = UUID.randomUUID().toString();
        resetTokens.put(resetToken, new ResetTokenData(user.getId(), LocalDateTime.now().plusMinutes(TOKEN_EXPIRY_MINUTES)));

        // In a real implementation, you would send an email with the reset link
        // For the prototype, we'll return the token (for testing purposes)
        return resetToken;
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        // Validate token
        ResetTokenData tokenData = resetTokens.get(request.getToken());
        if (tokenData == null) {
            throw new RuntimeException("Invalid or expired reset token");
        }

        if (LocalDateTime.now().isAfter(tokenData.expiryTime)) {
            resetTokens.remove(request.getToken());
            throw new RuntimeException("Reset token has expired");
        }

        // Validate password match
        if (!request.getPassword().equals(request.getConfirmPassword())) {
            throw new RuntimeException("Passwords do not match");
        }

        // Find user and update password
        User user = userRepository.findById(tokenData.userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        user.setPassword(passwordEncoder.encode(request.getPassword()));
        userRepository.save(user);

        // Remove the used token
        resetTokens.remove(request.getToken());
    }

    @Transactional
    public void cleanupExpiredTokens() {
        LocalDateTime now = LocalDateTime.now();
        resetTokens.entrySet().removeIf(entry -> entry.getValue().expiryTime.isBefore(now));
    }
}