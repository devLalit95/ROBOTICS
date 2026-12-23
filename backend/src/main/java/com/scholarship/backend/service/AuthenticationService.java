package com.scholarship.backend.service;

import com.scholarship.backend.audit.AuditService;
import com.scholarship.backend.dto.AuthResponse;
import com.scholarship.backend.dto.LoginRequest;
import com.scholarship.backend.dto.RegisterRequest;
import com.scholarship.backend.dto.UserResponse;
import com.scholarship.backend.entity.RefreshToken;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.exception.BadRequestException;
import com.scholarship.backend.exception.UnauthorizedException;
import com.scholarship.backend.repository.UserRepository;
import com.scholarship.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthenticationService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final RefreshTokenService refreshTokenService;
    private final AuditService audit;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .mobile(request.getMobile())
                .password(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.STUDENT)
                .status(true)
                .build();

        userRepository.save(user);

        String jwtToken = jwtService.generateToken(user);
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user);

        return AuthResponse.builder()
                .token(jwtToken)
                .refreshToken(refreshToken.getToken())
                .message("Registration successful")
                .user(UserResponse.fromEntity(user))
                .build();
    }

    public AuthResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            request.getEmail(),
                            request.getPassword()
                    )
            );
        } catch (AuthenticationException ex) {
            audit.record(request.getEmail(), "AUTH_LOGIN_FAILED", "USER", null, "FAILURE", "Invalid credentials");
            // Deliberately use the same response for an unknown user and a bad password.
            throw new UnauthorizedException("Invalid email or password");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UnauthorizedException("Invalid email or password"));

        String jwtToken = jwtService.generateToken(user);
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user);

        return AuthResponse.builder()
                .token(jwtToken)
                .refreshToken(refreshToken.getToken())
                .message("Login successful")
                .user(UserResponse.fromEntity(user))
                .build();
    }

    public AuthResponse refreshToken(String refreshToken) {
        String newAccessToken = refreshTokenService.refreshAccessToken(refreshToken);
        String username = jwtService.extractUsername(newAccessToken);
        
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        return AuthResponse.builder()
                .token(newAccessToken)
                .refreshToken(refreshToken)
                .message("Token refreshed successfully")
                .user(UserResponse.fromEntity(user))
                .build();
    }

    public void logout(String email) {
        userRepository.findByEmail(email)
                .ifPresent(user -> refreshTokenService.deleteByUserId(user.getId()));
    }
}
