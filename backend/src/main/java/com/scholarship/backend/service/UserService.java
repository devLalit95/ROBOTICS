package com.scholarship.backend.service;

import com.scholarship.backend.dto.ProfileUpdateDTO;
import com.scholarship.backend.dto.UserDTO;
import com.scholarship.backend.entity.User;
import com.scholarship.backend.entity.UserActivity;
import com.scholarship.backend.exception.ResourceNotFoundException;
import com.scholarship.backend.repository.UserActivityRepository;
import com.scholarship.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UserActivityRepository userActivityRepository;

    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(id)));
        return UserDTO.fromEntity(user);
    }

    public UserDTO getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));
        return UserDTO.fromEntity(user);
    }

    public List<UserDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(UserDTO::fromEntity)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserDTO updateUser(Long userId, ProfileUpdateDTO profileUpdateDTO) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(userId)));

        // Update user fields if provided
        if (profileUpdateDTO.getName() != null) {
            user.setName(profileUpdateDTO.getName());
        }
        if (profileUpdateDTO.getEmail() != null) {
            user.setEmail(profileUpdateDTO.getEmail());
        }
        if (profileUpdateDTO.getMobile() != null) {
            user.setMobile(profileUpdateDTO.getMobile());
        }

        User updatedUser = userRepository.save(user);

        // Log activity
        logUserActivity(userId, UserActivity.ActionType.PROFILE_UPDATE, "User", userId, "Profile updated");

        return UserDTO.fromEntity(updatedUser);
    }

    @Transactional
    public void deactivateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(userId)));

        user.setStatus(false);
        userRepository.save(user);

        // Log activity
        logUserActivity(userId, UserActivity.ActionType.ACCOUNT_DEACTIVATED, "User", userId, "Account deactivated");
    }

    @Transactional
    public void activateUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(userId)));

        user.setStatus(true);
        userRepository.save(user);

        // Log activity
        logUserActivity(userId, UserActivity.ActionType.ACCOUNT_ACTIVATED, "User", userId, "Account activated");
    }

    @Transactional
    public UserDTO updateUserProfile(Long userId, ProfileUpdateDTO profileUpdateDTO) {
        return updateUser(userId, profileUpdateDTO);
    }

    @Transactional
    public UserDTO updateUserStatus(Long userId, Boolean status, Long adminId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", String.valueOf(userId)));

        user.setStatus(status);
        User updatedUser = userRepository.save(user);

        // Log activity
        UserActivity.ActionType action = status ? UserActivity.ActionType.ACCOUNT_ACTIVATED : UserActivity.ActionType.ACCOUNT_DEACTIVATED;
        logUserActivity(userId, action, "User", userId, 
                "Account status changed to " + status);

        return UserDTO.fromEntity(updatedUser);
    }

    @Transactional
    public void deleteUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new ResourceNotFoundException("User", "id", String.valueOf(userId));
        }
        userRepository.deleteById(userId);
    }

    public List<UserActivity> getUserActivities(Long userId) {
        return userActivityRepository.findByUserIdOrderByTimestampDesc(userId);
    }

    public void logUserActivity(Long userId, UserActivity.ActionType action, String entityType, Long entityId, String details) {
        UserActivity activity = UserActivity.builder()
                .userId(userId)
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .details(details)
                .build();
        userActivityRepository.save(activity);
    }

    public long getUserActivityCount(Long userId, UserActivity.ActionType action) {
        return userActivityRepository.countByUserIdAndAction(userId, action);
    }
}