package com.quizify.backend;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quizify.backend.entity.CorrectOption;
import com.quizify.backend.entity.Difficulty;
import com.quizify.backend.entity.Question;
import com.quizify.backend.entity.Quiz;
import com.quizify.backend.entity.QuizAttempt;
import com.quizify.backend.entity.Role;
import com.quizify.backend.entity.User;
import com.quizify.backend.repository.AttemptAnswerRepository;
import com.quizify.backend.repository.QuestionRepository;
import com.quizify.backend.repository.QuizAttemptRepository;
import com.quizify.backend.repository.QuizRepository;
import com.quizify.backend.repository.UserRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DashboardIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private AttemptAnswerRepository attemptAnswerRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        attemptAnswerRepository.deleteAll();
        quizAttemptRepository.deleteAll();
        questionRepository.deleteAll();
        quizRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void dashboardAggregatesOnlyTheAuthenticatedUsersCompletedAttempts() throws Exception {
        User admin = saveUser("admin@example.com", "Admin", Role.ADMIN);
        User student = saveUser("student@example.com", "Student", Role.USER);
        User anotherStudent = saveUser("other@example.com", "Other", Role.USER);
        Quiz quiz = createQuiz(admin);
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        student.setCurrentStreak(2);
        student.setLongestStreak(3);
        student.setLastActivityDate(today);
        userRepository.save(student);

        createAttempt(student, quiz, true, 1, 2, 50.0, Instant.now());
        createAttempt(student, quiz, true, 2, 2, 100.0, Instant.now().minusSeconds(60));
        createAttempt(student, quiz, false, 2, 2, 100.0, Instant.now());
        createAttempt(anotherStudent, quiz, true, 2, 2, 100.0, Instant.now());
        String token = loginAndReturnToken("student@example.com");

        mockMvc.perform(get("/api/users/me/stats")
                        .header("Authorization", "Bearer " + token)
                        .param("userId", anotherStudent.getId().toString()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalCompletedAttempts").value(2))
                .andExpect(jsonPath("$.data.averagePercentage").value(75.0))
                .andExpect(jsonPath("$.data.bestPercentage").value(100.0))
                .andExpect(jsonPath("$.data.currentStreak").value(2))
                .andExpect(jsonPath("$.data.longestStreak").value(3))
                .andExpect(jsonPath("$.data.lastActivityDate").value(today.toString()))
                .andExpect(jsonPath("$.data.activeDates.length()").value(1))
                .andExpect(jsonPath("$.data.recentAttempts.length()").value(2))
                .andExpect(jsonPath("$.data.email").doesNotExist())
                .andExpect(jsonPath("$.data.passwordHash").doesNotExist());
    }

    @Test
    void noAttemptsReturnZeroStatsAndSubmissionsOnOneDayCountAsOneStreakDay() throws Exception {
        User admin = saveUser("admin@example.com", "Admin", Role.ADMIN);
        User student = saveUser("student@example.com", "Student", Role.USER);
        Quiz quiz = createQuiz(admin);
        Question question = createQuestion(quiz);
        String token = loginAndReturnToken("student@example.com");

        mockMvc.perform(get("/api/users/me/stats").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalCompletedAttempts").value(0))
                .andExpect(jsonPath("$.data.averagePercentage").value(0.0))
                .andExpect(jsonPath("$.data.bestPercentage").value(0.0))
                .andExpect(jsonPath("$.data.currentStreak").value(0))
                .andExpect(jsonPath("$.data.longestStreak").value(0))
                .andExpect(jsonPath("$.data.recentAttempts.length()").value(0));

        List<Map<String, Object>> answers = List.of(Map.of(
                "questionId", question.getId(),
                "selectedOption", "A"
        ));
        String body = objectMapper.writeValueAsString(answers);
        for (int i = 0; i < 2; i++) {
            mockMvc.perform(post("/api/quizzes/{quizId}/attempts", quiz.getId())
                            .header("Authorization", "Bearer " + token)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(body))
                    .andExpect(status().isCreated());
        }

        User refreshed = userRepository.findById(student.getId()).orElseThrow();
        org.junit.jupiter.api.Assertions.assertEquals(1, refreshed.getCurrentStreak());
        org.junit.jupiter.api.Assertions.assertEquals(1, refreshed.getLongestStreak());
        org.junit.jupiter.api.Assertions.assertEquals(LocalDate.now(ZoneOffset.UTC), refreshed.getLastActivityDate());
    }

    private User saveUser(String email, String name, Role role) {
        User user = new User();
        user.setName(name);
        user.setEmail(email);
        user.setPasswordHash(new BCryptPasswordEncoder().encode("Password123"));
        user.setRole(role);
        return userRepository.save(user);
    }

    private Quiz createQuiz(User creator) {
        Quiz quiz = new Quiz();
        quiz.setTitle("Dashboard test quiz");
        quiz.setCategory("Test");
        quiz.setDifficulty(Difficulty.EASY);
        quiz.setPublished(true);
        quiz.setCreatedBy(creator);
        return quizRepository.save(quiz);
    }

    private Question createQuestion(Quiz quiz) {
        Question question = new Question();
        question.setQuiz(quiz);
        question.setQuestionText("Which option is correct?");
        question.setOptionA("A");
        question.setOptionB("B");
        question.setOptionC("C");
        question.setOptionD("D");
        question.setCorrectOption(CorrectOption.A);
        return questionRepository.save(question);
    }

    private void createAttempt(
            User user, Quiz quiz, boolean completed, int score, int totalQuestions,
            double percentage, Instant submittedAt
    ) {
        QuizAttempt attempt = new QuizAttempt();
        attempt.setUser(user);
        attempt.setQuiz(quiz);
        attempt.setCompleted(completed);
        attempt.setScore(score);
        attempt.setTotalQuestions(totalQuestions);
        attempt.setPercentage(percentage);
        attempt.setSubmittedAt(submittedAt);
        quizAttemptRepository.save(attempt);
    }

    private String loginAndReturnToken(String email) throws Exception {
        String payload = objectMapper.writeValueAsString(Map.of(
                "email", email,
                "password", "Password123"
        ));

        String response = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        return objectMapper.readTree(response).path("data").path("accessToken").asText();
    }
}
