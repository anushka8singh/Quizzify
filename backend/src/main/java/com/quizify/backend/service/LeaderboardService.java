package com.quizify.backend.service;

import com.quizify.backend.dto.LeaderboardEntryResponse;
import com.quizify.backend.repository.LeaderboardProjection;
import com.quizify.backend.repository.QuizAttemptRepository;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LeaderboardService {

    private final QuizAttemptRepository quizAttemptRepository;

    public LeaderboardService(QuizAttemptRepository quizAttemptRepository) {
        this.quizAttemptRepository = quizAttemptRepository;
    }

    @Transactional(readOnly = true)
    public List<LeaderboardEntryResponse> getLeaderboard(int limit) {
        List<LeaderboardProjection> entries =
                quizAttemptRepository.findLeaderboard(PageRequest.of(0, limit));

        return java.util.stream.IntStream.range(0, entries.size())
                .mapToObj(index -> {
                    LeaderboardProjection entry = entries.get(index);
                    return new LeaderboardEntryResponse(
                            index + 1,
                            entry.getUserId(),
                            entry.getDisplayName(),
                            entry.getTotalPoints(),
                            entry.getQuizzesCompleted(),
                            entry.getAveragePercentage()
                    );
                })
                .toList();
    }
}
