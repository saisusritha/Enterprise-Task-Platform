package com.taskplatform.dto;

import com.taskplatform.entity.Task;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class TaskDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        @NotBlank(message = "Task title is required")
        private String title;

        private String description;
        private Task.Priority priority;

        @NotNull(message = "Column ID is required")
        private Long columnId;

        private Long assigneeId;
        private LocalDate dueDate;
        private Integer storyPoints;
        private List<String> labels;
        private Long parentTaskId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateRequest {
        private String title;
        private String description;
        private Task.Priority priority;
        private Task.TaskStatus status;
        private Long assigneeId;
        private LocalDate dueDate;
        private Integer storyPoints;
        private List<String> labels;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class MoveRequest {
        @NotNull
        private Long targetColumnId;

        @NotNull
        private Integer position;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TaskResponse {
        private Long id;
        private String taskKey;
        private String title;
        private String description;
        private Task.Priority priority;
        private Task.TaskStatus status;
        private Integer position;
        private LocalDate dueDate;
        private Integer storyPoints;
        private UserDto.UserResponse assignee;
        private UserDto.UserResponse reporter;
        private List<String> labels;
        private Integer commentCount;
        private Integer subTaskCount;
        private Long columnId;
        private String columnName;
        private Long projectId;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }
}
