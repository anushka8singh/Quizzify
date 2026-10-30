package com.quizify.backend.dto;

import com.quizify.backend.entity.Difficulty;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateQuizRequest(
        @NotBlank(message = "Title is required.")
        @Size(max = 200, message = "Title must be at most 200 characters.")
        String title,

        @Size(max = 2000, message = "Description must be at most 2000 characters.")
        String description,

        @NotBlank(message = "Category is required.")
        @Size(max = 100, message = "Category must be at most 100 characters.")
        String category,

        @NotNull(message = "Difficulty is required.")
        Difficulty difficulty
) {
}
