package com.quizify.backend.repository;

public interface LeaderboardProjection {

    Long getUserId();

    String getDisplayName();

    Long getTotalPoints();

    Long getQuizzesCompleted();

    Double getAveragePercentage();
}
