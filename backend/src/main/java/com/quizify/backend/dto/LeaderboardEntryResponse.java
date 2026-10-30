package com.quizify.backend.dto;

public record LeaderboardEntryResponse(
        int rank,
        Long userId,
        String displayName,
        long totalPoints,
        long quizzesCompleted,
        double averagePercentage
) {
}
