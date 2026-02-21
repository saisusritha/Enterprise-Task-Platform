package com.taskplatform.dto;

import com.taskplatform.entity.Project;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

public class ProjectDto {

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CreateRequest {
        @NotBlank(message = "Project name is required")
        @Size(max = 100)
        private String name;

        private String description;

        @Size(max = 10)
        private String keyPrefix;

        private String color;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UpdateRequest {
        @Size(max = 100)
        private String name;

        private String description;
        private String color;
        private Project.Status status;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectResponse {
        private Long id;
        private String name;
        private String description;
        private String keyPrefix;
        private Project.Status status;
        private String color;
        private UserDto.UserResponse owner;
        private List<UserDto.UserResponse> members;
        private Integer boardCount;
        private Long taskCount;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ProjectSummary {
        private Long id;
        private String name;
        private String keyPrefix;
        private Project.Status status;
        private String color;
        private Integer memberCount;
        private Long taskCount;
        private LocalDateTime updatedAt;
    }
}
