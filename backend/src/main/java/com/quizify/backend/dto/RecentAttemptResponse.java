package com.quizify.backend.dto;

import com.quizify.backend.repository.RecentAttemptProjection;
import java.time.Instant;

public record RecentAttemptResponse(
        String quizTitle,
        int score,
        int totalQuestions,
        double percentage,
        Instant completedAt
) {
    public static RecentAttemptResponse from(RecentAttemptProjection projection) {
        return new RecentAttemptResponse(
                projection.getQuizTitle(),
                projection.getScore(),
                projection.getTotalQuestions(),
                projection.getPercentage(),
                projection.getCompletedAt()
        );
    }
}
