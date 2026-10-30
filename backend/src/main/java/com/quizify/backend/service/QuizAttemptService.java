package com.quizify.backend.service;

import com.quizify.backend.dto.AttemptHistoryItemResponse;
import com.quizify.backend.dto.AttemptResultResponse;
import com.quizify.backend.dto.RecentAttemptResponse;
import com.quizify.backend.dto.UserStatsResponse;
import com.quizify.backend.entity.AttemptAnswer;
import com.quizify.backend.entity.CorrectOption;
import com.quizify.backend.entity.Question;
import com.quizify.backend.entity.Quiz;
import com.quizify.backend.entity.QuizAttempt;
import com.quizify.backend.entity.Role;
import com.quizify.backend.entity.User;
import com.quizify.backend.exception.ResourceNotFoundException;
import com.quizify.backend.repository.AttemptAnswerRepository;
import com.quizify.backend.repository.QuizAttemptRepository;
import com.quizify.backend.repository.QuizRepository;
import com.quizify.backend.repository.UserRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.TreeSet;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QuizAttemptService {

    private final QuizAttemptRepository quizAttemptRepository;
    private final AttemptAnswerRepository attemptAnswerRepository;
    private final QuizRepository quizRepository;
    private final UserRepository userRepository;

    public QuizAttemptService(
            QuizAttemptRepository quizAttemptRepository,
            AttemptAnswerRepository attemptAnswerRepository,
            QuizRepository quizRepository,
            UserRepository userRepository
    ) {
        this.quizAttemptRepository = quizAttemptRepository;
        this.attemptAnswerRepository = attemptAnswerRepository;
        this.quizRepository = quizRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<AttemptHistoryItemResponse> getAttemptHistoryForCurrentUser() {
        User currentUser = requireAuthenticatedUser();
        return quizAttemptRepository.findByUserIdAndCompletedTrueOrderByCreatedAtDesc(currentUser.getId()).stream()
                .map(AttemptHistoryItemResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public AttemptResultResponse getAttemptResult(Long attemptId) {
        User currentUser = requireAuthenticatedUser();
        QuizAttempt attempt = quizAttemptRepository.findByIdWithDetails(attemptId)
                .orElseThrow(() -> new ResourceNotFoundException("Attempt not found."));

        if (!Objects.equals(attempt.getUser().getId(), currentUser.getId()) && currentUser.getRole() != Role.ADMIN) {
            throw new IllegalStateException("You cannot view another user's result.");
        }

        return AttemptResultResponse.from(attempt);
    }

    @Transactional(readOnly = true)
    public UserStatsResponse getCurrentUserStats() {
        User currentUser = requireAuthenticatedUser();
        var attemptStats = quizAttemptRepository.getCompletedAttemptStats(currentUser.getId());
        long totalAttempts = attemptStats.getTotalCompletedAttempts() == null
                ? 0 : attemptStats.getTotalCompletedAttempts();
        double average = attemptStats.getAveragePercentage() == null
                ? 0.0 : attemptStats.getAveragePercentage();
        double best = attemptStats.getBestPercentage() == null
                ? 0.0 : attemptStats.getBestPercentage();

        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        Instant activityStart = today.minusDays(6).atStartOfDay(ZoneOffset.UTC).toInstant();
        Instant activityEnd = today.plusDays(1).atStartOfDay(ZoneOffset.UTC).toInstant();
        TreeSet<LocalDate> activeDates = new TreeSet<>();
        quizAttemptRepository.findRecentCompletedActivityTimestamps(
                        currentUser.getId(), activityStart, activityEnd)
                .stream()
                .map(timestamp -> timestamp.atZone(ZoneOffset.UTC).toLocalDate())
                .forEach(activeDates::add);

        List<RecentAttemptResponse> recentAttempts = quizAttemptRepository
                .findRecentCompletedAttempts(currentUser.getId(), PageRequest.of(0, 5))
                .stream()
                .map(RecentAttemptResponse::from)
                .toList();

        return new UserStatsResponse(
                totalAttempts,
                average,
                best,
                currentUser.getCurrentStreak(),
                currentUser.getLongestStreak(),
                currentUser.getLastActivityDate(),
                List.copyOf(activeDates),
                recentAttempts
        );
    }

    @Transactional
    public QuizAttempt submitAttempt(Long quizId, List<com.quizify.backend.dto.AttemptAnswerRequest> answers) {
        User currentUser = requireAuthenticatedUserForUpdate();
        Quiz quiz = quizRepository.findByIdWithQuestions(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));

        if (!quiz.isPublished()) {
            throw new IllegalArgumentException("Quiz is not available for attempts.");
        }

        List<Question> questions = quiz.getQuestions();
        if (questions == null || questions.isEmpty()) {
            throw new IllegalArgumentException("Quiz has no questions to submit.");
        }

        QuizAttempt attempt = new QuizAttempt();
        attempt.setUser(currentUser);
        attempt.setQuiz(quiz);
        attempt.setCompleted(false);
        attempt.setTotalQuestions(questions.size());
        attempt.setScore(0);
        attempt.setPercentage(0.0);

        List<AttemptAnswer> persistedAnswers = new ArrayList<>();
        int correctCount = 0;

        for (Question question : questions) {
            AttemptAnswer answer = new AttemptAnswer();
            answer.setAttempt(attempt);
            answer.setQuestion(question);
            answer.setQuestionText(question.getQuestionText());
            answer.setOptionA(question.getOptionA());
            answer.setOptionB(question.getOptionB());
            answer.setOptionC(question.getOptionC());
            answer.setOptionD(question.getOptionD());
            answer.setCorrectOption(question.getCorrectOption());
            answer.setExplanation(question.getExplanation());
            answer.setUnanswered(true);
            answer.setCorrect(false);
            answer.setSelectedOption(null);

            for (com.quizify.backend.dto.AttemptAnswerRequest request : answers) {
                if (Objects.equals(request.questionId(), question.getId())) {
                    CorrectOption selected = parseOption(request.selectedOption());
                    answer.setSelectedOption(selected);
                    answer.setUnanswered(selected == null);
                    boolean isCorrect = selected != null && selected == question.getCorrectOption();
                    answer.setCorrect(isCorrect);
                    if (isCorrect) {
                        correctCount++;
                    }
                    break;
                }
            }

            persistedAnswers.add(answer);
        }

        attempt.setAnswers(persistedAnswers);
        attempt.setScore(correctCount);
        attempt.setCompleted(true);
        attempt.setSubmittedAt(Instant.now());
        attempt.setPercentage(questions.isEmpty() ? 0.0 : ((double) correctCount / questions.size()) * 100.0);
        currentUser.recordCompletedQuizOn(attempt.getSubmittedAt().atZone(ZoneOffset.UTC).toLocalDate());

        QuizAttempt saved = quizAttemptRepository.save(attempt);
        attemptAnswerRepository.saveAll(persistedAnswers);
        return saved;
    }

    private CorrectOption parseOption(String selectedOption) {
        if (selectedOption == null || selectedOption.isBlank()) {
            return null;
        }
        try {
            return CorrectOption.valueOf(selectedOption.trim().toUpperCase());
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Selected option must be one of A, B, C, or D.");
        }
    }

    private User requireAuthenticatedUser() {
        String email = authenticatedEmail();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }

    private User requireAuthenticatedUserForUpdate() {
        String email = authenticatedEmail();
        return userRepository.findByEmailForUpdate(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
    }

    private String authenticatedEmail() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new IllegalStateException("Authentication is required.");
        }

        return authentication.getName();
    }
}
