package com.quizify.backend.controller;

import com.quizify.backend.dto.ApiResponse;
import com.quizify.backend.dto.CreateQuestionRequest;
import com.quizify.backend.dto.CreateQuizRequest;
import com.quizify.backend.dto.PublicQuizDetailResponse;
import com.quizify.backend.dto.QuestionResponse;
import com.quizify.backend.dto.QuizDetailResponse;
import com.quizify.backend.dto.QuizResponse;
import com.quizify.backend.dto.UpdateQuestionRequest;
import com.quizify.backend.dto.UpdateQuizRequest;
import com.quizify.backend.service.QuizService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @GetMapping("/admin/quizzes")
    public ResponseEntity<ApiResponse<List<QuizResponse>>> listAdminQuizzes() {
        return ResponseEntity.ok(ApiResponse.success(quizService.listQuizzesForAdmin()));
    }

    @PostMapping("/admin/quizzes")
    public ResponseEntity<ApiResponse<QuizResponse>> createQuiz(@Valid @RequestBody CreateQuizRequest request) {
        QuizResponse response = quizService.createQuiz(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(response));
    }

    @GetMapping("/admin/quizzes/{quizId}")
    public ResponseEntity<ApiResponse<QuizDetailResponse>> getAdminQuiz(@PathVariable Long quizId) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getQuizForAdmin(quizId)));
    }

    @PutMapping("/admin/quizzes/{quizId}")
    public ResponseEntity<ApiResponse<QuizResponse>> updateQuiz(@PathVariable Long quizId, @Valid @RequestBody UpdateQuizRequest request) {
        return ResponseEntity.ok(ApiResponse.success(quizService.updateQuiz(quizId, request)));
    }

    @DeleteMapping("/admin/quizzes/{quizId}")
    public ResponseEntity<ApiResponse<Void>> deleteQuiz(@PathVariable Long quizId) {
        quizService.deleteQuiz(quizId);
        return ResponseEntity.ok(ApiResponse.success(null, "Quiz deleted successfully."));
    }

    @PatchMapping("/admin/quizzes/{quizId}/publish")
    public ResponseEntity<ApiResponse<QuizResponse>> publishQuiz(@PathVariable Long quizId) {
        return ResponseEntity.ok(ApiResponse.success(quizService.publishQuiz(quizId)));
    }

    @PatchMapping("/admin/quizzes/{quizId}/unpublish")
    public ResponseEntity<ApiResponse<QuizResponse>> unpublishQuiz(@PathVariable Long quizId) {
        return ResponseEntity.ok(ApiResponse.success(quizService.unpublishQuiz(quizId)));
    }

    @PostMapping("/admin/quizzes/{quizId}/questions")
    public ResponseEntity<ApiResponse<QuestionResponse>> addQuestion(@PathVariable Long quizId, @Valid @RequestBody CreateQuestionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.success(quizService.addQuestion(quizId, request)));
    }

    @PutMapping("/admin/quizzes/{quizId}/questions/{questionId}")
    public ResponseEntity<ApiResponse<QuestionResponse>> updateQuestion(
            @PathVariable Long quizId,
            @PathVariable Long questionId,
            @Valid @RequestBody UpdateQuestionRequest request
    ) {
        return ResponseEntity.ok(ApiResponse.success(quizService.updateQuestion(quizId, questionId, request)));
    }

    @DeleteMapping("/admin/quizzes/{quizId}/questions/{questionId}")
    public ResponseEntity<ApiResponse<Void>> deleteQuestion(@PathVariable Long quizId, @PathVariable Long questionId) {
        quizService.deleteQuestion(quizId, questionId);
        return ResponseEntity.ok(ApiResponse.success(null, "Question deleted successfully."));
    }

    @GetMapping("/quizzes")
    public ResponseEntity<ApiResponse<List<QuizResponse>>> listPublishedQuizzes() {
        return ResponseEntity.ok(ApiResponse.success(quizService.listPublishedQuizzes()));
    }

    @GetMapping("/quizzes/{quizId}")
    public ResponseEntity<ApiResponse<PublicQuizDetailResponse>> getPublishedQuiz(@PathVariable Long quizId) {
        return ResponseEntity.ok(ApiResponse.success(quizService.getPublishedQuiz(quizId)));
    }
}
