package com.quizify.backend.dto;

import com.quizify.backend.entity.QuizAttempt;
import java.time.Instant;
import java.util.List;

public record AttemptResultResponse(
        Long id,
        Long quizId,
        String quizTitle,
        String quizCategory,
        int score,
        int totalQuestions,
        double percentage,
        boolean completed,
        Instant submittedAt,
        List<AttemptQuestionResultResponse> answers
) {
    public static AttemptResultResponse from(QuizAttempt attempt) {
        return new AttemptResultResponse(
                attempt.getId(),
                attempt.getQuiz() != null ? attempt.getQuiz().getId() : null,
                attempt.getQuiz() != null ? attempt.getQuiz().getTitle() : null,
                attempt.getQuiz() != null ? attempt.getQuiz().getCategory() : null,
                attempt.getScore(),
                attempt.getTotalQuestions(),
                attempt.getPercentage(),
                attempt.isCompleted(),
                attempt.getSubmittedAt(),
                attempt.getAnswers() == null ? List.of() : attempt.getAnswers().stream()
                        .map(AttemptQuestionResultResponse::from)
                        .toList()
        );
    }
}
