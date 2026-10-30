package com.quizify.backend;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quizify.backend.entity.AttemptAnswer;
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
class AttemptIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private QuizRepository quizRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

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
    void shouldAllowUserToFetchOwnResult() throws Exception {
        User admin = saveUser("admin@example.com", Role.ADMIN);
        User student = saveUser("student@example.com", Role.USER);
        Quiz quiz = createPublishedQuiz(admin);
        Question question = createQuestion(quiz, "Which Java keyword is used to define a class?", "interface", "class", "new", "static", CorrectOption.B);

        Long attemptId = submitAttempt(student, quiz.getId(), question.getId(), "B");
        String token = loginAndReturnToken("student@example.com", "Password123");

        mockMvc.perform(get("/api/attempts/{attemptId}/result", attemptId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.score").value(1))
                .andExpect(jsonPath("$.data.totalQuestions").value(1))
                .andExpect(jsonPath("$.data.answers[0].correct").value(true))
                .andExpect(jsonPath("$.data.answers[0].selectedOption").value("B"));
    }

    @Test
    void shouldRejectAnotherUserViewingResult() throws Exception {
        User admin = saveUser("admin@example.com", Role.ADMIN);
        User studentOne = saveUser("student1@example.com", Role.USER);
        User studentTwo = saveUser("student2@example.com", Role.USER);
        Quiz quiz = createPublishedQuiz(admin);
        Question question = createQuestion(quiz, "Which option is correct?", "A", "B", "C", "D", CorrectOption.C);
        Long attemptId = submitAttempt(studentOne, quiz.getId(), question.getId(), "C");
        String token = loginAndReturnToken("student2@example.com", "Password123");

        mockMvc.perform(get("/api/attempts/{attemptId}/result", attemptId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error").value("You cannot view another user's result."));
    }

    @Test
    void shouldReturnUserHistoryNewestFirst() throws Exception {
        User admin = saveUser("admin@example.com", Role.ADMIN);
        User student = saveUser("student@example.com", Role.USER);
        Quiz quiz = createPublishedQuiz(admin);
        Question firstQuestion = createQuestion(quiz, "First question", "A", "B", "C", "D", CorrectOption.A);
        Question secondQuestion = createQuestion(quiz, "Second question", "A", "B", "C", "D", CorrectOption.D);

        Long firstAttemptId = submitAttempt(student, quiz.getId(), firstQuestion.getId(), "A");
        Long secondAttemptId = submitAttempt(student, quiz.getId(), secondQuestion.getId(), "D");
        String token = loginAndReturnToken("student@example.com", "Password123");

        mockMvc.perform(get("/api/attempts/history")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.length()", greaterThanOrEqualTo(2)))
                .andExpect(jsonPath("$.data[0].id").value(secondAttemptId.intValue()))
                .andExpect(jsonPath("$.data[1].id").value(firstAttemptId.intValue()));
    }

    private User saveUser(String email, Role role) {
        User user = new User();
        user.setName("Test User");
        user.setEmail(email);
        user.setPasswordHash(new BCryptPasswordEncoder().encode("Password123"));
        user.setRole(role);
        return userRepository.save(user);
    }

    private Quiz createPublishedQuiz(User admin) {
        Quiz quiz = new Quiz();
        quiz.setTitle("Java Fundamentals");
        quiz.setDescription("A simple Java quiz.");
        quiz.setCategory("Java");
        quiz.setDifficulty(Difficulty.EASY);
        quiz.setPublished(true);
        quiz.setCreatedBy(admin);
        return quizRepository.save(quiz);
    }

    private Question createQuestion(Quiz quiz, String text, String optionA, String optionB, String optionC, String optionD, CorrectOption correctOption) {
        Question question = new Question();
        question.setQuiz(quiz);
        question.setQuestionText(text);
        question.setOptionA(optionA);
        question.setOptionB(optionB);
        question.setOptionC(optionC);
        question.setOptionD(optionD);
        question.setCorrectOption(correctOption);
        question.setExplanation("Explanation for " + text);
        return questionRepository.save(question);
    }

    private Long submitAttempt(User user, Long quizId, Long questionId, String selectedOption) {
        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quizRepository.findById(quizId).orElseThrow());
        attempt.setUser(user);
        attempt.setCompleted(true);
        attempt.setScore(1);
        attempt.setTotalQuestions(1);
        attempt.setPercentage(100.0);
        QuizAttempt savedAttempt = quizAttemptRepository.save(attempt);

        AttemptAnswer answer = new AttemptAnswer();
        answer.setAttempt(savedAttempt);
        answer.setQuestion(questionRepository.findById(questionId).orElseThrow());
        answer.setQuestionText(answer.getQuestion().getQuestionText());
        answer.setOptionA(answer.getQuestion().getOptionA());
        answer.setOptionB(answer.getQuestion().getOptionB());
        answer.setOptionC(answer.getQuestion().getOptionC());
        answer.setOptionD(answer.getQuestion().getOptionD());
        answer.setCorrectOption(answer.getQuestion().getCorrectOption());
        answer.setExplanation(answer.getQuestion().getExplanation());
        answer.setSelectedOption(CorrectOption.valueOf(selectedOption));
        answer.setCorrect(answer.getSelectedOption() == answer.getCorrectOption());
        answer.setUnanswered(false);
        attemptAnswerRepository.save(answer);

        savedAttempt.getAnswers().add(answer);
        return savedAttempt.getId();
    }

    private String loginAndReturnToken(String email, String password) throws Exception {
        Map<String, Object> payload = Map.of(
                "email", email,
                "password", password
        );

        String body = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        return objectMapper.readTree(body).path("data").path("accessToken").asText();
    }
}
