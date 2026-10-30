package com.quizify.backend.repository;

import java.time.Instant;

public interface RecentAttemptProjection {

    String getQuizTitle();

    Integer getScore();

    Integer getTotalQuestions();

    Double getPercentage();

    Instant getCompletedAt();
}
