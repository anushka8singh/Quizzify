package com.quizify.backend.controller;

import com.quizify.backend.dto.ApiResponse;
import com.quizify.backend.dto.AttemptAnswerRequest;
import com.quizify.backend.dto.AttemptHistoryItemResponse;
import com.quizify.backend.dto.AttemptResultResponse;
import com.quizify.backend.dto.UserStatsResponse;
import com.quizify.backend.entity.QuizAttempt;
import com.quizify.backend.service.QuizAttemptService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class AttemptController {

    private final QuizAttemptService quizAttemptService;

    public AttemptController(QuizAttemptService quizAttemptService) {
        this.quizAttemptService = quizAttemptService;
    }

    @PostMapping("/quizzes/{quizId}/attempts")
    public ResponseEntity<ApiResponse<AttemptResultResponse>> submitAttempt(
            @PathVariable Long quizId,
            @Valid @RequestBody List<AttemptAnswerRequest> answers
    ) {
        QuizAttempt attempt = quizAttemptService.submitAttempt(quizId, answers);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(AttemptResultResponse.from(attempt)));
    }

    @GetMapping("/attempts/history")
    public ResponseEntity<ApiResponse<List<AttemptHistoryItemResponse>>> getAttemptHistory() {
        return ResponseEntity.ok(ApiResponse.success(quizAttemptService.getAttemptHistoryForCurrentUser()));
    }

    @GetMapping("/attempts/{attemptId}/result")
    public ResponseEntity<ApiResponse<AttemptResultResponse>> getAttemptResult(@PathVariable Long attemptId) {
        return ResponseEntity.ok(ApiResponse.success(quizAttemptService.getAttemptResult(attemptId)));
    }

    @GetMapping("/users/me/stats")
    public ResponseEntity<ApiResponse<UserStatsResponse>> getCurrentUserStats() {
        return ResponseEntity.ok(ApiResponse.success(quizAttemptService.getCurrentUserStats()));
    }
}
