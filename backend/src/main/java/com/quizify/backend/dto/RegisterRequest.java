package com.quizify.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Name is required.")
        @Size(min = 2, max = 120, message = "Name must be between 2 and 120 characters.")
        String name,

        @NotBlank(message = "Email is required.")
        @Email(message = "Email must be a valid address.")
        String email,

        @NotBlank(message = "Password is required.")
        @Size(min = 8, message = "Password must contain at least 8 characters.")
        String password
) {
}
