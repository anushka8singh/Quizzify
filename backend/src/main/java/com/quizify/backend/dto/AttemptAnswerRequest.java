package com.quizify.backend.dto;

import jakarta.validation.constraints.NotNull;

public record AttemptAnswerRequest(
        @NotNull(message = "Question ID is required.")
        Long questionId,

        String selectedOption
) {
}
