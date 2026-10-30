package com.quizify.backend;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.quizify.backend.entity.Difficulty;
import com.quizify.backend.entity.Quiz;
import com.quizify.backend.entity.QuizAttempt;
import com.quizify.backend.entity.Role;
import com.quizify.backend.entity.User;
import com.quizify.backend.repository.AttemptAnswerRepository;
import com.quizify.backend.repository.QuizAttemptRepository;
import com.quizify.backend.repository.QuizRepository;
import com.quizify.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class LeaderboardIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private AttemptAnswerRepository attemptAnswerRepository;

    @BeforeEach
    void setUp() {
        attemptAnswerRepository.deleteAll();
        quizAttemptRepository.deleteAll();
        quizRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void aggregatesCompletedAttemptsAndAppliesDeterministicRanking() throws Exception {
        User quizCreator = createUser("Creator");
        User noAttempts = createUser("No Attempts");
        User alexFirst = createUser("Alex");
        User alexSecond = createUser("aLeX");
        User alexSameRank = createUser("alex");
        User blair = createUser("Blair");
        User casey = createUser("Casey");
        Quiz quiz = createQuiz(quizCreator);

        createAttempt(alexFirst, quiz, true, 2, 50.0);
        createAttempt(alexFirst, quiz, true, 3, 100.0);
        createAttempt(alexFirst, quiz, false, 100, 100.0);
        createAttempt(alexSecond, quiz, true, 5, 90.0);
        createAttempt(alexSameRank, quiz, true, 5, 90.0);
        createAttempt(blair, quiz, true, 5, 90.0);
        createAttempt(casey, quiz, true, 6, 10.0);

        mockMvc.perform(get("/api/leaderboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.length()").value(5))
                .andExpect(jsonPath("$.data[0].userId").value(casey.getId().intValue()))
                .andExpect(jsonPath("$.data[0].totalPoints").value(6))
                .andExpect(jsonPath("$.data[1].userId").value(alexSecond.getId().intValue()))
                .andExpect(jsonPath("$.data[2].userId").value(alexSameRank.getId().intValue()))
                .andExpect(jsonPath("$.data[3].userId").value(blair.getId().intValue()))
                .andExpect(jsonPath("$.data[4].userId").value(alexFirst.getId().intValue()))
                .andExpect(jsonPath("$.data[4].totalPoints").value(5))
                .andExpect(jsonPath("$.data[4].quizzesCompleted").value(2))
                .andExpect(jsonPath("$.data[4].averagePercentage").value(75.0))
                .andExpect(jsonPath("$.data[4].rank").value(5))
                .andExpect(jsonPath("$.data[*].userId").value(not(hasItem(noAttempts.getId().intValue()))))
                .andExpect(jsonPath("$.data[0].email").doesNotExist())
                .andExpect(jsonPath("$.data[0].passwordHash").doesNotExist());
    }

    @Test
    void requestedLimitIsAppliedAndMustBeBetweenOneAndFifty() throws Exception {
        User creator = createUser("Creator");
        Quiz quiz = createQuiz(creator);
        User first = createUser("First");
        User second = createUser("Second");
        createAttempt(first, quiz, true, 1, 100.0);
        createAttempt(second, quiz, true, 2, 50.0);

        mockMvc.perform(get("/api/leaderboard").param("limit", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].rank").value(1));

        mockMvc.perform(get("/api/leaderboard").param("limit", "51"))
                .andExpect(status().isBadRequest());

        mockMvc.perform(get("/api/leaderboard").param("limit", "0"))
                .andExpect(status().isBadRequest());
    }

    private User createUser(String name) {
        User user = new User();
        user.setName(name);
        user.setEmail(name.replace(" ", "").toLowerCase() + userRepository.count() + "@example.com");
        user.setPasswordHash("not-used-in-leaderboard-test");
        user.setRole(Role.USER);
        return userRepository.save(user);
    }

    private Quiz createQuiz(User creator) {
        Quiz quiz = new Quiz();
        quiz.setTitle("Leaderboard test quiz");
        quiz.setCategory("Test");
        quiz.setDifficulty(Difficulty.EASY);
        quiz.setCreatedBy(creator);
        return quizRepository.save(quiz);
    }

    private void createAttempt(User user, Quiz quiz, boolean completed, int score, double percentage) {
        QuizAttempt attempt = new QuizAttempt();
        attempt.setUser(user);
        attempt.setQuiz(quiz);
        attempt.setCompleted(completed);
        attempt.setScore(score);
        attempt.setTotalQuestions(10);
        attempt.setPercentage(percentage);
        quizAttemptRepository.save(attempt);
    }
}
