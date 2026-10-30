package com.quizify.backend.dto;

import com.quizify.backend.entity.Question;

public record PublicQuestionResponse(
        Long id,
        String questionText,
        String optionA,
        String optionB,
        String optionC,
        String optionD
) {
    public static PublicQuestionResponse from(Question question) {
        return new PublicQuestionResponse(
                question.getId(),
                question.getQuestionText(),
                question.getOptionA(),
                question.getOptionB(),
                question.getOptionC(),
                question.getOptionD()
        );
    }
}
