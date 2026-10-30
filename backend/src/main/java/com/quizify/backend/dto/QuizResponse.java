package com.quizify.backend.dto;

import com.quizify.backend.entity.Difficulty;
import com.quizify.backend.entity.Quiz;
import java.time.Instant;

public record QuizResponse(
        Long id,
        String title,
        String description,
        String category,
        Difficulty difficulty,
        boolean published,
        Long createdById,
        Instant createdAt,
        Instant updatedAt,
        int questionCount
) {
    public static QuizResponse from(Quiz quiz) {
        return new QuizResponse(
                quiz.getId(),
                quiz.getTitle(),
                quiz.getDescription(),
                quiz.getCategory(),
                quiz.getDifficulty(),
                quiz.isPublished(),
                quiz.getCreatedBy() != null ? quiz.getCreatedBy().getId() : null,
                quiz.getCreatedAt(),
                quiz.getUpdatedAt(),
                quiz.getQuestions() == null ? 0 : quiz.getQuestions().size()
        );
    }
}
