package com.quizify.backend.service;

import com.quizify.backend.dto.CreateQuestionRequest;
import com.quizify.backend.dto.CreateQuizRequest;
import com.quizify.backend.dto.PublicQuizDetailResponse;
import com.quizify.backend.dto.QuestionResponse;
import com.quizify.backend.dto.QuizDetailResponse;
import com.quizify.backend.dto.QuizResponse;
import com.quizify.backend.dto.UpdateQuestionRequest;
import com.quizify.backend.dto.UpdateQuizRequest;
import com.quizify.backend.entity.Question;
import com.quizify.backend.entity.Quiz;
import com.quizify.backend.entity.Role;
import com.quizify.backend.entity.User;
import com.quizify.backend.exception.ResourceNotFoundException;
import com.quizify.backend.repository.QuestionRepository;
import com.quizify.backend.repository.QuizRepository;
import com.quizify.backend.repository.UserRepository;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuestionRepository questionRepository;
    private final UserRepository userRepository;

    public QuizService(QuizRepository quizRepository, QuestionRepository questionRepository, UserRepository userRepository) {
        this.quizRepository = quizRepository;
        this.questionRepository = questionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public QuizResponse createQuiz(CreateQuizRequest request) {
        User currentUser = requireAdminUser();

        Quiz quiz = new Quiz();
        quiz.setTitle(request.title());
        quiz.setDescription(request.description());
        quiz.setCategory(request.category());
        quiz.setDifficulty(request.difficulty());
        quiz.setPublished(false);
        quiz.setCreatedBy(currentUser);

        Quiz saved = quizRepository.save(quiz);
        return QuizResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public List<QuizResponse> listQuizzesForAdmin() {
        requireAdminUser();
        return quizRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(QuizResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public QuizDetailResponse getQuizForAdmin(Long quizId) {
        requireAdminUser();
        Quiz quiz = quizRepository.findByIdWithQuestions(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));
        return QuizDetailResponse.from(quiz);
    }

    @Transactional
    public QuizResponse updateQuiz(Long quizId, UpdateQuizRequest request) {
        requireAdminUser();
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));

        quiz.setTitle(request.title());
        quiz.setDescription(request.description());
        quiz.setCategory(request.category());
        quiz.setDifficulty(request.difficulty());

        return QuizResponse.from(quizRepository.save(quiz));
    }

    @Transactional
    public void deleteQuiz(Long quizId) {
        requireAdminUser();
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));
        quizRepository.delete(quiz);
    }

    @Transactional
    public QuizResponse publishQuiz(Long quizId) {
        requireAdminUser();
        Quiz quiz = quizRepository.findByIdWithQuestions(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));

        if (quiz.getQuestions() == null || quiz.getQuestions().isEmpty()) {
            throw new IllegalArgumentException("A quiz must contain at least one question before publishing.");
        }

        quiz.setPublished(true);
        return QuizResponse.from(quizRepository.save(quiz));
    }

    @Transactional
    public QuizResponse unpublishQuiz(Long quizId) {
        requireAdminUser();
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));
        quiz.setPublished(false);
        return QuizResponse.from(quizRepository.save(quiz));
    }

    @Transactional
    public QuestionResponse addQuestion(Long quizId, CreateQuestionRequest request) {
        requireAdminUser();
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));

        Question question = new Question();
        question.setQuiz(quiz);
        applyQuestionValues(question, request.questionText(), request.optionA(), request.optionB(), request.optionC(), request.optionD(), request.correctOption(), request.explanation());

        quiz.getQuestions().add(question);
        questionRepository.save(question);
        return QuestionResponse.from(question);
    }

    @Transactional
    public QuestionResponse updateQuestion(Long quizId, Long questionId, UpdateQuestionRequest request) {
        requireAdminUser();
        Question question = questionRepository.findByIdAndQuizId(questionId, quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found for this quiz."));

        applyQuestionValues(question, request.questionText(), request.optionA(), request.optionB(), request.optionC(), request.optionD(), request.correctOption(), request.explanation());
        return QuestionResponse.from(questionRepository.save(question));
    }

    @Transactional
    public void deleteQuestion(Long quizId, Long questionId) {
        requireAdminUser();
        Question question = questionRepository.findByIdAndQuizId(questionId, quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Question not found for this quiz."));

        questionRepository.delete(question);
    }

    @Transactional(readOnly = true)
    public List<QuizResponse> listPublishedQuizzes() {
        return quizRepository.findByPublishedTrueOrderByCreatedAtDesc().stream()
                .map(QuizResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public PublicQuizDetailResponse getPublishedQuiz(Long quizId) {
        Quiz quiz = quizRepository.findPublishedByIdWithQuestions(quizId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));
        return PublicQuizDetailResponse.from(quiz);
    }

    private void applyQuestionValues(
            Question question,
            String questionText,
            String optionA,
            String optionB,
            String optionC,
            String optionD,
            com.quizify.backend.entity.CorrectOption correctOption,
            String explanation
    ) {
        question.setQuestionText(questionText);
        question.setOptionA(optionA);
        question.setOptionB(optionB);
        question.setOptionC(optionC);
        question.setOptionD(optionD);
        question.setCorrectOption(correctOption);
        question.setExplanation(explanation);
    }

    private User requireAdminUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated() || "anonymousUser".equals(authentication.getPrincipal())) {
            throw new IllegalStateException("Authentication is required.");
        }

        String email = authentication.getName();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));

        if (user.getRole() != Role.ADMIN) {
            throw new IllegalStateException("Admin access required.");
        }

        return user;
    }
}
