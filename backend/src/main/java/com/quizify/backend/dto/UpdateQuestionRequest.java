package com.quizify.backend.dto;

import com.quizify.backend.entity.CorrectOption;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateQuestionRequest(
        @NotBlank(message = "Question text is required.")
        @Size(max = 2000, message = "Question text must be at most 2000 characters.")
        String questionText,

        @NotBlank(message = "Option A is required.")
        @Size(max = 500, message = "Option A must be at most 500 characters.")
        String optionA,

        @NotBlank(message = "Option B is required.")
        @Size(max = 500, message = "Option B must be at most 500 characters.")
        String optionB,

        @NotBlank(message = "Option C is required.")
        @Size(max = 500, message = "Option C must be at most 500 characters.")
        String optionC,

        @NotBlank(message = "Option D is required.")
        @Size(max = 500, message = "Option D must be at most 500 characters.")
        String optionD,

        @NotNull(message = "Correct option is required.")
        CorrectOption correctOption,

        @Size(max = 2000, message = "Explanation must be at most 2000 characters.")
        String explanation
) {
}
