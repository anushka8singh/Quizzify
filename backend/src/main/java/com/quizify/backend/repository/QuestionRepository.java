package com.quizify.backend.repository;

import com.quizify.backend.entity.Question;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    List<Question> findByQuizIdOrderByIdAsc(Long quizId);

    Optional<Question> findByIdAndQuizId(Long id, Long quizId);
}
