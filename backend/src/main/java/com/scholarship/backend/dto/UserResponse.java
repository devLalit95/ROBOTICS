package com.scholarship.backend.dto;

import com.scholarship.backend.entity.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String email;
    private String name;
    private String mobile;
    private User.Role role;
    private Boolean status;

    public static UserResponse fromEntity(User user) {
        return new UserResponse(
                user.getId(),
                user.getEmail(),
                user.getName(),
                user.getMobile(),
                user.getRole(),
                user.getStatus()
        );
    }
}
