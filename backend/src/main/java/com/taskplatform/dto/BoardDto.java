package com.taskplatform.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

public class BoardDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        @NotBlank(message = "Board name is required")
        private String name;

        private String description;

        @NotNull(message = "Project ID is required")
        private Long projectId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BoardResponse {
        private Long id;
        private String name;
        private String description;
        private Integer position;
        private Long projectId;
        private String projectName;
        private List<ColumnResponse> columns;
        private LocalDateTime createdAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ColumnCreateRequest {
        @NotBlank(message = "Column name is required")
        private String name;

        private String color;
        private Integer wipLimit;

        @NotNull
        private Long boardId;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ColumnResponse {
        private Long id;
        private String name;
        private Integer position;
        private String color;
        private Integer wipLimit;
        private List<TaskDto.TaskResponse> tasks;
        private LocalDateTime createdAt;
    }
}
