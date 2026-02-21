package com.taskplatform.service;

import com.taskplatform.dto.TaskDto;
import com.taskplatform.dto.UserDto;
import com.taskplatform.entity.Task;
import com.taskplatform.entity.TaskColumn;
import com.taskplatform.entity.User;
import com.taskplatform.exception.BadRequestException;
import com.taskplatform.exception.ForbiddenException;
import com.taskplatform.exception.ResourceNotFoundException;
import com.taskplatform.repository.CommentRepository;
import com.taskplatform.repository.TaskColumnRepository;
import com.taskplatform.repository.TaskRepository;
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
public class TaskService {

    private final TaskRepository taskRepository;
    private final TaskColumnRepository taskColumnRepository;
    private final UserRepository userRepository;
    private final CommentRepository commentRepository;

    @CacheEvict(value = "tasks", allEntries = true)
    @Transactional
    public TaskDto.TaskResponse createTask(TaskDto.CreateRequest request, String reporterEmail) {
        User reporter = getUserByEmail(reporterEmail);
        TaskColumn column = taskColumnRepository.findById(request.getColumnId())
                .orElseThrow(() -> new ResourceNotFoundException("Column not found"));

        User assignee = null;
        if (request.getAssigneeId() != null) {
            assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
        }

        Task parentTask = null;
        if (request.getParentTaskId() != null) {
            parentTask = taskRepository.findById(request.getParentTaskId())
                    .orElseThrow(() -> new ResourceNotFoundException("Parent task not found"));
        }

        Integer maxPosition = taskRepository.findMaxPositionInColumn(column.getId()).orElse(-1);

        // Generate task key
        String projectKey = column.getBoard().getProject().getKeyPrefix();
        long taskCount = taskRepository.countByProjectIdAndStatus(column.getBoard().getProject().getId(), Task.TaskStatus.TODO)
                + taskRepository.countByProjectIdAndStatus(column.getBoard().getProject().getId(), Task.TaskStatus.IN_PROGRESS)
                + taskRepository.countByProjectIdAndStatus(column.getBoard().getProject().getId(), Task.TaskStatus.DONE) + 1;
        String taskKey = projectKey + "-" + taskCount;

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .priority(request.getPriority() != null ? request.getPriority() : Task.Priority.MEDIUM)
                .status(Task.TaskStatus.TODO)
                .position(maxPosition + 1)
                .dueDate(request.getDueDate())
                .storyPoints(request.getStoryPoints())
                .labels(request.getLabels() != null ? request.getLabels() : List.of())
                .taskKey(taskKey)
                .column(column)
                .assignee(assignee)
                .reporter(reporter)
                .parentTask(parentTask)
                .build();

        return mapTaskToResponse(taskRepository.save(task));
    }

    @Cacheable(value = "tasks", key = "#taskId")
    @Transactional(readOnly = true)
    public TaskDto.TaskResponse getTaskById(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        return mapTaskToResponse(task);
    }

    @Transactional(readOnly = true)
    public List<TaskDto.TaskResponse> getTasksByColumn(Long columnId) {
        return taskRepository.findByColumnIdOrderByPositionAsc(columnId)
                .stream()
                .map(this::mapTaskToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TaskDto.TaskResponse> getMyTasks(String userEmail) {
        User user = getUserByEmail(userEmail);
        return taskRepository.findOpenTasksByAssignee(user)
                .stream()
                .map(this::mapTaskToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TaskDto.TaskResponse> getProjectTasks(Long projectId) {
        return taskRepository.findAllByProjectId(projectId)
                .stream()
                .map(this::mapTaskToResponse)
                .collect(Collectors.toList());
    }

    @CacheEvict(value = "tasks", allEntries = true)
    @Transactional
    public TaskDto.TaskResponse updateTask(Long taskId, TaskDto.UpdateRequest request, String userEmail) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getDueDate() != null) task.setDueDate(request.getDueDate());
        if (request.getStoryPoints() != null) task.setStoryPoints(request.getStoryPoints());
        if (request.getLabels() != null) task.setLabels(request.getLabels());
        if (request.getAssigneeId() != null) {
            User assignee = userRepository.findById(request.getAssigneeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Assignee not found"));
            task.setAssignee(assignee);
        }

        return mapTaskToResponse(taskRepository.save(task));
    }

    @CacheEvict(value = "tasks", allEntries = true)
    @Transactional
    public TaskDto.TaskResponse moveTask(Long taskId, TaskDto.MoveRequest request) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        TaskColumn targetColumn = taskColumnRepository.findById(request.getTargetColumnId())
                .orElseThrow(() -> new ResourceNotFoundException("Target column not found"));

        task.setColumn(targetColumn);
        task.setPosition(request.getPosition());

        // Update status based on column name
        String columnName = targetColumn.getName().toLowerCase();
        if (columnName.contains("done") || columnName.contains("complete")) {
            task.setStatus(Task.TaskStatus.DONE);
        } else if (columnName.contains("progress") || columnName.contains("doing")) {
            task.setStatus(Task.TaskStatus.IN_PROGRESS);
        } else if (columnName.contains("review")) {
            task.setStatus(Task.TaskStatus.IN_REVIEW);
        } else {
            task.setStatus(Task.TaskStatus.TODO);
        }

        return mapTaskToResponse(taskRepository.save(task));
    }

    @CacheEvict(value = "tasks", allEntries = true)
    @Transactional
    public void deleteTask(Long taskId, String userEmail) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));

        boolean isReporter = task.getReporter().getEmail().equals(userEmail);
        boolean isAssignee = task.getAssignee() != null && task.getAssignee().getEmail().equals(userEmail);

        if (!isReporter && !isAssignee) {
            throw new ForbiddenException("You don't have permission to delete this task");
        }

        taskRepository.delete(task);
    }

    private User getUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public TaskDto.TaskResponse mapTaskToResponse(Task task) {
        int commentCount = task.getComments() != null ? task.getComments().size() : 0;
        int subTaskCount = task.getSubTasks() != null ? task.getSubTasks().size() : 0;

        return TaskDto.TaskResponse.builder()
                .id(task.getId())
                .taskKey(task.getTaskKey())
                .title(task.getTitle())
                .description(task.getDescription())
                .priority(task.getPriority())
                .status(task.getStatus())
                .position(task.getPosition())
                .dueDate(task.getDueDate())
                .storyPoints(task.getStoryPoints())
                .assignee(task.getAssignee() != null ? mapUserToResponse(task.getAssignee()) : null)
                .reporter(mapUserToResponse(task.getReporter()))
                .labels(task.getLabels())
                .commentCount(commentCount)
                .subTaskCount(subTaskCount)
                .columnId(task.getColumn().getId())
                .columnName(task.getColumn().getName())
                .projectId(task.getColumn().getBoard().getProject().getId())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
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
                .build();
    }
}
