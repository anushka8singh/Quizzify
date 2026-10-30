package com.quizify.backend.dto;

import com.quizify.backend.entity.AttemptAnswer;
import com.quizify.backend.entity.CorrectOption;

public record AttemptQuestionResultResponse(
        Long questionId,
        String questionText,
        String optionA,
        String optionB,
        String optionC,
        String optionD,
        String selectedOption,
        String correctOption,
        boolean correct,
        boolean unanswered,
        String explanation
) {
    public static AttemptQuestionResultResponse from(AttemptAnswer answer) {
        CorrectOption selected = answer.getSelectedOption();
        CorrectOption correct = answer.getCorrectOption();

        return new AttemptQuestionResultResponse(
                answer.getQuestion() != null ? answer.getQuestion().getId() : null,
                answer.getQuestionText(),
                answer.getOptionA(),
                answer.getOptionB(),
                answer.getOptionC(),
                answer.getOptionD(),
                selected == null ? null : selected.name(),
                correct == null ? null : correct.name(),
                answer.isCorrect(),
                answer.isUnanswered(),
                answer.getExplanation()
        );
    }
}
