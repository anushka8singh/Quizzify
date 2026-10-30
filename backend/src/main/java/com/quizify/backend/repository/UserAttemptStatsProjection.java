package com.quizify.backend.repository;

public interface UserAttemptStatsProjection {

    Long getTotalCompletedAttempts();

    Double getAveragePercentage();

    Double getBestPercentage();
}
