package com.quizify.backend.dto;

import com.quizify.backend.entity.Difficulty;
import com.quizify.backend.entity.Quiz;
import java.time.Instant;
import java.util.List;

public record QuizDetailResponse(
        Long id,
        String title,
        String description,
        String category,
        Difficulty difficulty,
        boolean published,
        Long createdById,
        Instant createdAt,
        Instant updatedAt,
        List<QuestionResponse> questions
) {
    public static QuizDetailResponse from(Quiz quiz) {
        return new QuizDetailResponse(
                quiz.getId(),
                quiz.getTitle(),
                quiz.getDescription(),
                quiz.getCategory(),
                quiz.getDifficulty(),
                quiz.isPublished(),
                quiz.getCreatedBy() != null ? quiz.getCreatedBy().getId() : null,
                quiz.getCreatedAt(),
                quiz.getUpdatedAt(),
                quiz.getQuestions() == null ? List.of() : quiz.getQuestions().stream().map(QuestionResponse::from).toList()
        );
    }
}
