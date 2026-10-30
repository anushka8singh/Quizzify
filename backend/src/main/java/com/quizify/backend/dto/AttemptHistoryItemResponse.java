package com.quizify.backend.dto;

import com.quizify.backend.entity.QuizAttempt;
import java.time.Instant;

public record AttemptHistoryItemResponse(
        Long id,
        Long quizId,
        String quizTitle,
        int score,
        int totalQuestions,
        double percentage,
        Instant submittedAt
) {
    public static AttemptHistoryItemResponse from(QuizAttempt attempt) {
        return new AttemptHistoryItemResponse(
                attempt.getId(),
                attempt.getQuiz() != null ? attempt.getQuiz().getId() : null,
                attempt.getQuiz() != null ? attempt.getQuiz().getTitle() : null,
                attempt.getScore(),
                attempt.getTotalQuestions(),
                attempt.getPercentage(),
                attempt.getSubmittedAt()
        );
    }
}
