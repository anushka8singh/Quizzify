package com.quizify.backend.repository;

import com.quizify.backend.entity.QuizAttempt;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {

    List<QuizAttempt> findByUserIdOrderByCreatedAtDesc(Long userId);

    List<QuizAttempt> findByUserIdAndCompletedTrueOrderByCreatedAtDesc(Long userId);

    @EntityGraph(attributePaths = {"quiz", "answers"})
    @Query("select a from QuizAttempt a where a.id = :id")
    Optional<QuizAttempt> findByIdWithDetails(@Param("id") Long id);

    long countByUserIdAndCompletedTrue(Long userId);

    @Query("""
            select count(a.id) as totalCompletedAttempts,
                   avg(a.percentage) as averagePercentage,
                   max(a.percentage) as bestPercentage
            from QuizAttempt a
            where a.user.id = :userId and a.completed = true
            """)
    UserAttemptStatsProjection getCompletedAttemptStats(@Param("userId") Long userId);

    @Query("""
            select a.quiz.title as quizTitle,
                   a.score as score,
                   a.totalQuestions as totalQuestions,
                   a.percentage as percentage,
                   coalesce(a.submittedAt, a.createdAt) as completedAt
            from QuizAttempt a
            where a.user.id = :userId and a.completed = true
            order by coalesce(a.submittedAt, a.createdAt) desc, a.id desc
            """)
    List<RecentAttemptProjection> findRecentCompletedAttempts(
            @Param("userId") Long userId,
            Pageable pageable
    );

    @Query("""
            select coalesce(a.submittedAt, a.createdAt)
            from QuizAttempt a
            where a.user.id = :userId
              and a.completed = true
              and coalesce(a.submittedAt, a.createdAt) >= :start
              and coalesce(a.submittedAt, a.createdAt) < :end
            """)
    List<Instant> findRecentCompletedActivityTimestamps(
            @Param("userId") Long userId,
            @Param("start") Instant start,
            @Param("end") Instant end
    );

    @Query("""
            select a.user.id as userId,
                   a.user.name as displayName,
                   sum(a.score) as totalPoints,
                   count(a.id) as quizzesCompleted,
                   avg(a.percentage) as averagePercentage
            from QuizAttempt a
            where a.completed = true
            group by a.user.id, a.user.name
            order by sum(a.score) desc,
                     avg(a.percentage) desc,
                     lower(a.user.name) asc,
                     a.user.id asc
            """)
    List<LeaderboardProjection> findLeaderboard(Pageable pageable);
}
