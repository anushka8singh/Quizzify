package com.quizify.backend.dto;

import com.quizify.backend.entity.Difficulty;
import com.quizify.backend.entity.Quiz;
import java.time.Instant;
import java.util.List;

public record PublicQuizDetailResponse(
        Long id,
        String title,
        String description,
        String category,
        Difficulty difficulty,
        boolean published,
        Instant createdAt,
        Instant updatedAt,
        List<PublicQuestionResponse> questions
) {
    public static PublicQuizDetailResponse from(Quiz quiz) {
        return new PublicQuizDetailResponse(
                quiz.getId(),
                quiz.getTitle(),
                quiz.getDescription(),
                quiz.getCategory(),
                quiz.getDifficulty(),
                quiz.isPublished(),
                quiz.getCreatedAt(),
                quiz.getUpdatedAt(),
                quiz.getQuestions() == null ? List.of() : quiz.getQuestions().stream().map(PublicQuestionResponse::from).toList()
        );
    }
}
