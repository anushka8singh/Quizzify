package com.quizify.backend;

import static org.hamcrest.Matchers.hasKey;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.quizify.backend.entity.Role;
import com.quizify.backend.entity.User;
import com.quizify.backend.repository.AttemptAnswerRepository;
import com.quizify.backend.repository.QuestionRepository;
import com.quizify.backend.repository.QuizAttemptRepository;
import com.quizify.backend.repository.QuizRepository;
import com.quizify.backend.repository.UserRepository;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.bcrypt.BCrypt;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AttemptAnswerRepository attemptAnswerRepository;

    @Autowired
    private QuizAttemptRepository quizAttemptRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private QuizRepository quizRepository;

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
    void shouldRegisterUserSuccessfully() throws Exception {
        Map<String, Object> payload = Map.of(
                "name", "Alice Student",
                "email", "alice@example.com",
                "password", "Password123"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.user.email").value("alice@example.com"))
                .andExpect(jsonPath("$.data.user.role").value("USER"))
                .andExpect(jsonPath("$.data.accessToken").isString())
                .andExpect(jsonPath("$.data.user.id").isNumber());

        User saved = userRepository.findByEmail("alice@example.com").orElseThrow();
        assertEquals(Role.USER, saved.getRole());
    }

    @Test
    void shouldRejectDuplicateEmailRegistration() throws Exception {
        Map<String, Object> payload = Map.of(
                "name", "Alice Student",
                "email", "alice@example.com",
                "password", "Password123"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("An account with this email already exists."));
    }

    @Test
    void shouldStorePasswordAsBcryptHash() throws Exception {
        Map<String, Object> payload = Map.of(
                "name", "Alice Student",
                "email", "alice@example.com",
                "password", "Password123"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated());

        User saved = userRepository.findByEmail("alice@example.com").orElseThrow();
        assertNotNull(saved.getPasswordHash());
        assertNotNull(saved.getPasswordHash());
        assertFalse(saved.getPasswordHash().equals("Password123"));
        assertTrue(BCrypt.checkpw("Password123", saved.getPasswordHash()));
        assertTrue(saved.getPasswordHash().startsWith("$2a$") || saved.getPasswordHash().startsWith("$2b$"));
    }

    @Test
    void shouldLoginSuccessfullyAndIssueJwt() throws Exception {
        registerUser("alice@example.com");

        Map<String, Object> payload = Map.of(
                "email", "alice@example.com",
                "password", "Password123"
        );

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.accessToken").isString())
                .andExpect(jsonPath("$.data.user.email").value("alice@example.com"));
    }

    @Test
    void shouldRejectInvalidCredentials() throws Exception {
        registerUser("alice@example.com");

        Map<String, Object> payload = Map.of(
                "email", "alice@example.com",
                "password", "WrongPassword123"
        );

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Invalid email or password."));
    }

    @Test
    void shouldRejectMeRequestWithoutToken() throws Exception {
        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.error").value("Unauthorized."));
    }

    @Test
    void shouldAllowMeRequestWithValidToken() throws Exception {
        String token = registerAndReturnToken("alice@example.com");

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.email").value("alice@example.com"))
                .andExpect(jsonPath("$.data.role").value("USER"))
                .andExpect(jsonPath("$.data.passwordHash").doesNotExist());
    }

    @Test
    void shouldNeverCreateAdminFromPublicRegistration() throws Exception {
        Map<String, Object> payload = Map.of(
                "name", "Bad Actor",
                "email", "bad@example.com",
                "password", "Password123",
                "role", "ADMIN"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated());

        User saved = userRepository.findByEmail("bad@example.com").orElseThrow();
        assertEquals(Role.USER, saved.getRole());
    }

    @Test
    void shouldRejectUserWithoutAdminRoleForAdminOnlyEndpoint() throws Exception {
        String token = registerAndReturnToken("alice@example.com");

        mockMvc.perform(get("/api/admin/test")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.error").value("Forbidden."));
    }

    private void registerUser(String email) throws Exception {
        Map<String, Object> payload = Map.of(
                "name", "Alice Student",
                "email", email,
                "password", "Password123"
        );

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated());
    }

    private String registerAndReturnToken(String email) throws Exception {
        Map<String, Object> payload = Map.of(
                "name", "Alice Student",
                "email", email,
                "password", "Password123"
        );

        String body = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isCreated())
                .andReturn()
                .getResponse()
                .getContentAsString();

        return objectMapper.readTree(body).path("data").path("accessToken").asText();
    }
}
