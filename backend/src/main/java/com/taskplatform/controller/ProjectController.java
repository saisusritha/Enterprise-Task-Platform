package com.taskplatform.controller;

import com.taskplatform.dto.ApiResponse;
import com.taskplatform.dto.ProjectDto;
import com.taskplatform.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping
    public ResponseEntity<ApiResponse<ProjectDto.ProjectResponse>> createProject(
            @Valid @RequestBody ProjectDto.CreateRequest request,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(
                "Project created successfully",
                projectService.createProject(request, auth.getName())
        ));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ProjectDto.ProjectSummary>>> getMyProjects(Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(projectService.getUserProjects(auth.getName())));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ProjectDto.ProjectResponse>> getProject(
            @PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(projectService.getProjectById(id, auth.getName())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ProjectDto.ProjectResponse>> updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectDto.UpdateRequest request,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(
                "Project updated successfully",
                projectService.updateProject(id, request, auth.getName())
        ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteProject(
            @PathVariable Long id, Authentication auth) {
        projectService.deleteProject(id, auth.getName());
        return ResponseEntity.ok(ApiResponse.success("Project deleted successfully", null));
    }

    @PostMapping("/{id}/members")
    public ResponseEntity<ApiResponse<ProjectDto.ProjectResponse>> addMember(
            @PathVariable Long id,
            @RequestParam String email,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(
                "Member added successfully",
                projectService.addMember(id, email, auth.getName())
        ));
    }

    @DeleteMapping("/{id}/members/{memberId}")
    public ResponseEntity<ApiResponse<ProjectDto.ProjectResponse>> removeMember(
            @PathVariable Long id,
            @PathVariable Long memberId,
            Authentication auth) {
        return ResponseEntity.ok(ApiResponse.success(
                "Member removed successfully",
                projectService.removeMember(id, memberId, auth.getName())
        ));
    }
}
