package com.quizify.backend.entity;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.time.LocalDate;
import org.junit.jupiter.api.Test;

class UserStreakTest {

    @Test
    void firstActivityStartsCurrentAndLongestStreakAtOne() {
        User user = new User();

        user.recordCompletedQuizOn(LocalDate.of(2026, 1, 10));

        assertEquals(1, user.getCurrentStreak());
        assertEquals(1, user.getLongestStreak());
    }

    @Test
    void consecutiveActivityIncrementsCurrentStreak() {
        User user = userWithActivity(LocalDate.of(2026, 1, 10), 4, 4);

        user.recordCompletedQuizOn(LocalDate.of(2026, 1, 11));

        assertEquals(5, user.getCurrentStreak());
        assertEquals(5, user.getLongestStreak());
    }

    @Test
    void repeatActivityOnSameDateDoesNotIncrementStreak() {
        LocalDate activityDate = LocalDate.of(2026, 1, 10);
        User user = userWithActivity(activityDate, 3, 7);

        user.recordCompletedQuizOn(activityDate);

        assertEquals(3, user.getCurrentStreak());
        assertEquals(7, user.getLongestStreak());
        assertEquals(activityDate, user.getLastActivityDate());
    }

    @Test
    void missedDateResetsCurrentButNeverReducesLongestStreak() {
        User user = userWithActivity(LocalDate.of(2026, 1, 10), 6, 8);

        user.recordCompletedQuizOn(LocalDate.of(2026, 1, 12));

        assertEquals(1, user.getCurrentStreak());
        assertEquals(8, user.getLongestStreak());
    }

    @Test
    void earlierActivityDateDoesNotRewriteStreakState() {
        LocalDate latestDate = LocalDate.of(2026, 1, 12);
        User user = userWithActivity(latestDate, 2, 4);

        user.recordCompletedQuizOn(latestDate.minusDays(1));

        assertEquals(2, user.getCurrentStreak());
        assertEquals(4, user.getLongestStreak());
        assertEquals(latestDate, user.getLastActivityDate());
    }

    private User userWithActivity(LocalDate lastDate, int current, int longest) {
        User user = new User();
        user.setLastActivityDate(lastDate);
        user.setCurrentStreak(current);
        user.setLongestStreak(longest);
        return user;
    }
}
