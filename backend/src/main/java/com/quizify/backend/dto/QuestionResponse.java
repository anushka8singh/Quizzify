package com.quizify.backend.dto;

import com.quizify.backend.entity.CorrectOption;
import com.quizify.backend.entity.Question;

public record QuestionResponse(
        Long id,
        String questionText,
        String optionA,
        String optionB,
        String optionC,
        String optionD,
        CorrectOption correctOption,
        String explanation
) {
    public static QuestionResponse from(Question question) {
        return new QuestionResponse(
                question.getId(),
                question.getQuestionText(),
                question.getOptionA(),
                question.getOptionB(),
                question.getOptionC(),
                question.getOptionD(),
                question.getCorrectOption(),
                question.getExplanation()
        );
    }
}
