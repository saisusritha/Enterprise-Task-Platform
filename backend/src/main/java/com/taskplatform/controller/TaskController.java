package com.taskplatform.controller;

import com.taskplatform.dto.ApiResponse;
import com.taskplatform.dto.TaskDto;
import com.taskplatform.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @PostMapping
    public ResponseEntity<ApiResponse<TaskDto.TaskResponse>> createTask(
            @Valid @RequestBody TaskDto.CreateRequest request, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Task created", taskService.createTask(request, auth.getName())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskDto.TaskResponse>> getTask(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(taskService.getTaskById(id)));
    }

    @GetMapping("/my-tasks")
    public ResponseEntity<ApiResponse<List<TaskDto.TaskResponse>>> getMyTasks(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(taskService.getMyTasks(auth.getName())));
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<List<TaskDto.TaskResponse>>> getProjectTasks(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(taskService.getProjectTasks(projectId)));
    }

    @GetMapping("/column/{columnId}")
    public ResponseEntity<ApiResponse<List<TaskDto.TaskResponse>>> getColumnTasks(@PathVariable Long columnId) {
        return ResponseEntity.ok(ApiResponse.success(taskService.getTasksByColumn(columnId)));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<TaskDto.TaskResponse>> updateTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskDto.UpdateRequest request,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success("Task updated", taskService.updateTask(id, request, auth.getName())));
    }

    @PatchMapping("/{id}/move")
    public ResponseEntity<ApiResponse<TaskDto.TaskResponse>> moveTask(
            @PathVariable Long id,
            @Valid @RequestBody TaskDto.MoveRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Task moved", taskService.moveTask(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteTask(@PathVariable Long id, Authentication auth) {
        taskService.deleteTask(id, auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Task deleted", null));
    }
}
