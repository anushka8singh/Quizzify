package com.quizify.backend.dto;

import java.time.LocalDate;
import java.util.List;

public record UserStatsResponse(
        long totalCompletedAttempts,
        double averagePercentage,
        double bestPercentage,
        int currentStreak,
        int longestStreak,
        LocalDate lastActivityDate,
        List<LocalDate> activeDates,
        List<RecentAttemptResponse> recentAttempts
) {
}
