package com.scholarship.backend.service;

import com.scholarship.backend.entity.User;
import com.scholarship.backend.entity.UserActivity;
import com.scholarship.backend.entity.UserRole;
import com.scholarship.backend.repository.UserRepository;
import com.scholarship.backend.repository.UserRoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class RoleService {

    private final UserRepository userRepository;
    private final UserRoleRepository userRoleRepository;
    private final UserService userService;

    @Transactional
    public void changeUserRole(Long userId, User.Role newRole, Long adminId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with id: " + userId));

        User.Role oldRole = user.getRole();
        user.setRole(newRole);
        userRepository.save(user);

        // Log role change in UserRole table for audit
        UserRole userRole = UserRole.builder()
                .userId(userId)
                .role(newRole.name())
                .assignedBy(adminId)
                .build();
        userRoleRepository.save(userRole);

        // Log activity
        userService.logUserActivity(userId, UserActivity.ActionType.ROLE_CHANGE, "User", userId,
                "Role changed from " + oldRole + " to " + newRole + " by admin " + adminId);
    }

    public List<UserRole> getUserRoleHistory(Long userId) {
        return userRoleRepository.findByUserId(userId);
    }

    public User.Role getUserCurrentRole(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with id: " + userId));
        return user.getRole();
    }
}