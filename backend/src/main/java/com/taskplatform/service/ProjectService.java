package com.taskplatform.service;

import com.taskplatform.dto.BoardDto;
import com.taskplatform.dto.ProjectDto;
import com.taskplatform.dto.UserDto;
import com.taskplatform.entity.Board;
import com.taskplatform.entity.Project;
import com.taskplatform.entity.TaskColumn;
import com.taskplatform.entity.User;
import com.taskplatform.exception.BadRequestException;
import com.taskplatform.exception.ForbiddenException;
import com.taskplatform.exception.ResourceNotFoundException;
import com.taskplatform.repository.BoardRepository;
import com.taskplatform.repository.ProjectRepository;
import com.taskplatform.repository.TaskColumnRepository;
import com.taskplatform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final BoardRepository boardRepository;
    private final TaskColumnRepository taskColumnRepository;

    @Transactional
    public ProjectDto.ProjectResponse createProject(ProjectDto.CreateRequest request, String ownerEmail) {
        User owner = getUserByEmail(ownerEmail);

        String keyPrefix = request.getKeyPrefix() != null
                ? request.getKeyPrefix().toUpperCase()
                : generateKeyPrefix(request.getName());

        if (projectRepository.existsByKeyPrefix(keyPrefix)) {
            keyPrefix = keyPrefix + "_" + System.currentTimeMillis() % 1000;
        }

        Project project = Project.builder()
                .name(request.getName())
                .description(request.getDescription())
                .keyPrefix(keyPrefix)
                .color(request.getColor() != null ? request.getColor() : "#6366f1")
                .owner(owner)
                .status(Project.Status.ACTIVE)
                .build();

        project = projectRepository.save(project);

        // Create default board
        Board defaultBoard = Board.builder()
                .name("Main Board")
                .description("Default project board")
                .position(0)
                .project(project)
                .build();
        defaultBoard = boardRepository.save(defaultBoard);

        // Create default columns
        String[] defaultColumns = {"To Do", "In Progress", "In Review", "Done"};
        String[] defaultColors = {"#64748b", "#3b82f6", "#f59e0b", "#22c55e"};
        for (int i = 0; i < defaultColumns.length; i++) {
            TaskColumn column = TaskColumn.builder()
                    .name(defaultColumns[i])
                    .position(i)
                    .color(defaultColors[i])
                    .board(defaultBoard)
                    .build();
            taskColumnRepository.save(column);
        }

        return mapProjectToResponse(project);
    }

    @Cacheable(value = "projects", key = "#userEmail")
    @Transactional(readOnly = true)
    public List<ProjectDto.ProjectSummary> getUserProjects(String userEmail) {
        User user = getUserByEmail(userEmail);
        return projectRepository.findAllByUser(user)
                .stream()
                .map(this::mapProjectToSummary)
                .collect(Collectors.toList());
    }

    @Cacheable(value = "projects", key = "#projectId")
    @Transactional(readOnly = true)
    public ProjectDto.ProjectResponse getProjectById(Long projectId, String userEmail) {
        Project project = getProjectAndValidateAccess(projectId, userEmail);
        return mapProjectToResponse(project);
    }

    @CacheEvict(value = "projects", allEntries = true)
    @Transactional
    public ProjectDto.ProjectResponse updateProject(Long projectId, ProjectDto.UpdateRequest request, String userEmail) {
        Project project = getProjectAndValidateOwnership(projectId, userEmail);

        if (request.getName() != null) project.setName(request.getName());
        if (request.getDescription() != null) project.setDescription(request.getDescription());
        if (request.getColor() != null) project.setColor(request.getColor());
        if (request.getStatus() != null) project.setStatus(request.getStatus());

        return mapProjectToResponse(projectRepository.save(project));
    }

    @CacheEvict(value = "projects", allEntries = true)
    @Transactional
    public void deleteProject(Long projectId, String userEmail) {
        Project project = getProjectAndValidateOwnership(projectId, userEmail);
        projectRepository.delete(project);
    }

    @CacheEvict(value = "projects", allEntries = true)
    @Transactional
    public ProjectDto.ProjectResponse addMember(Long projectId, String memberEmail, String ownerEmail) {
        Project project = getProjectAndValidateOwnership(projectId, ownerEmail);
        User member = userRepository.findByEmail(memberEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with email: " + memberEmail));

        if (project.getMembers().contains(member)) {
            throw new BadRequestException("User is already a member of this project");
        }

        project.getMembers().add(member);
        return mapProjectToResponse(projectRepository.save(project));
    }

    @CacheEvict(value = "projects", allEntries = true)
    @Transactional
    public ProjectDto.ProjectResponse removeMember(Long projectId, Long memberId, String ownerEmail) {
        Project project = getProjectAndValidateOwnership(projectId, ownerEmail);
        User member = userRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        project.getMembers().remove(member);
        return mapProjectToResponse(projectRepository.save(project));
    }

    private Project getProjectAndValidateAccess(Long projectId, String userEmail) {
        User user = getUserByEmail(userEmail);
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        boolean isOwner = project.getOwner().getEmail().equals(userEmail);
        boolean isMember = project.getMembers().stream()
                .anyMatch(m -> m.getEmail().equals(userEmail));

        if (!isOwner && !isMember) {
            throw new ForbiddenException("You don't have access to this project");
        }

        return project;
    }

    private Project getProjectAndValidateOwnership(Long projectId, String userEmail) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        if (!project.getOwner().getEmail().equals(userEmail)) {
            throw new ForbiddenException("Only the project owner can perform this action");
        }

        return project;
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private String generateKeyPrefix(String name) {
        return name.replaceAll("[^A-Za-z0-9]", "")
                .toUpperCase()
                .substring(0, Math.min(5, name.length()));
    }

    private ProjectDto.ProjectResponse mapProjectToResponse(Project project) {
        return ProjectDto.ProjectResponse.builder()
                .id(project.getId())
                .name(project.getName())
                .description(project.getDescription())
                .keyPrefix(project.getKeyPrefix())
                .status(project.getStatus())
                .color(project.getColor())
                .owner(mapUserToResponse(project.getOwner()))
                .members(project.getMembers().stream().map(this::mapUserToResponse).collect(Collectors.toList()))
                .boardCount(project.getBoards().size())
                .taskCount(projectRepository.countTasksByProjectId(project.getId()))
                .createdAt(project.getCreatedAt())
                .updatedAt(project.getUpdatedAt())
                .build();
    }

    private ProjectDto.ProjectSummary mapProjectToSummary(Project project) {
        return ProjectDto.ProjectSummary.builder()
                .id(project.getId())
                .name(project.getName())
                .keyPrefix(project.getKeyPrefix())
                .status(project.getStatus())
                .color(project.getColor())
                .memberCount(project.getMembers().size() + 1)
                .taskCount(projectRepository.countTasksByProjectId(project.getId()))
                .updatedAt(project.getUpdatedAt())
                .build();
    }

    private UserDto.UserResponse mapUserToResponse(User user) {
        return UserDto.UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .fullName(user.getFullName())
                .avatarUrl(user.getAvatarUrl())
                .role(user.getRole())
                .build();
    }
}
