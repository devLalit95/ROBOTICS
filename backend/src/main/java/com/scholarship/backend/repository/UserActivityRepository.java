package com.scholarship.backend.repository;

import com.scholarship.backend.entity.UserActivity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface UserActivityRepository extends JpaRepository<UserActivity, Long> {

    List<UserActivity> findByUserIdOrderByTimestampDesc(Long userId);

    List<UserActivity> findByActionOrderByTimestampDesc(UserActivity.ActionType action);

    @Query("SELECT ua FROM UserActivity ua WHERE ua.userId = :userId AND ua.timestamp >= :startDate ORDER BY ua.timestamp DESC")
    List<UserActivity> findByUserIdAfterDate(@Param("userId") Long userId, @Param("startDate") LocalDateTime startDate);

    long countByUserIdAndAction(Long userId, UserActivity.ActionType action);
}