package com.scholarship.backend.repository;

import com.scholarship.backend.entity.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRoleRepository extends JpaRepository<UserRole, Long> {

    List<UserRole> findByUserId(Long userId);

    @Query("SELECT ur FROM UserRole ur WHERE ur.userId = :userId AND ur.role = :role")
    Optional<UserRole> findByUserIdAndRole(@Param("userId") Long userId, @Param("role") String role);

    void deleteByUserId(Long userId);
}