package com.quizify.backend.repository;

import com.quizify.backend.entity.Quiz;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface QuizRepository extends JpaRepository<Quiz, Long> {

    List<Quiz> findAllByOrderByCreatedAtDesc();

    List<Quiz> findByPublishedTrueOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = "questions")
    @Query("select q from Quiz q where q.id = :id")
    Optional<Quiz> findByIdWithQuestions(@Param("id") Long id);

    @EntityGraph(attributePaths = "questions")
    @Query("select q from Quiz q where q.published = true and q.id = :id")
    Optional<Quiz> findPublishedByIdWithQuestions(@Param("id") Long id);
}
