package com.taskplatform.controller;

import com.taskplatform.dto.ApiResponse;
import com.taskplatform.dto.CommentDto;
import com.taskplatform.service.CommentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/comments")
@RequiredArgsConstructor
public class CommentController {
    private final CommentService commentService;

    @PostMapping("/task/{taskId}")
    public ResponseEntity<ApiResponse<CommentDto.CommentResponse>> addComment(
            @PathVariable Long taskId, @Valid @RequestBody CommentDto.CreateRequest request, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Comment added", commentService.addComment(taskId, request, auth.getName())));
    }

    @GetMapping("/task/{taskId}")
    public ResponseEntity<ApiResponse<List<CommentDto.CommentResponse>>> getTaskComments(@PathVariable Long taskId) {
        return ResponseEntity.ok(ApiResponse.success(commentService.getTaskComments(taskId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<CommentDto.CommentResponse>> updateComment(
            @PathVariable Long id, @Valid @RequestBody CommentDto.CreateRequest request, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Comment updated", commentService.updateComment(id, request, auth.getName())));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteComment(@PathVariable Long id, Authentication auth) {
        commentService.deleteComment(id, auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Comment deleted", null));
    }
}
