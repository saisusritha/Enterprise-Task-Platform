package com.taskplatform.service;

import com.taskplatform.dto.CommentDto;
import com.taskplatform.dto.UserDto;
import com.taskplatform.entity.Comment;
import com.taskplatform.entity.Task;
import com.taskplatform.entity.User;
import com.taskplatform.exception.ForbiddenException;
import com.taskplatform.exception.ResourceNotFoundException;
import com.taskplatform.repository.CommentRepository;
import com.taskplatform.repository.TaskRepository;
import com.taskplatform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CommentService {

    private final CommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    @Transactional
    public CommentDto.CommentResponse addComment(Long taskId, CommentDto.CreateRequest request, String authorEmail) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found"));
        User author = userRepository.findByEmail(authorEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Comment comment = Comment.builder()
                .content(request.getContent())
                .task(task)
                .author(author)
                .isEdited(false)
                .build();

        return mapCommentToResponse(commentRepository.save(comment));
    }

    @Transactional(readOnly = true)
    public List<CommentDto.CommentResponse> getTaskComments(Long taskId) {
        return commentRepository.findByTaskIdOrderByCreatedAtAsc(taskId)
                .stream()
                .map(this::mapCommentToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public CommentDto.CommentResponse updateComment(Long commentId, CommentDto.CreateRequest request, String userEmail) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));

        if (!comment.getAuthor().getEmail().equals(userEmail)) {
            throw new ForbiddenException("You can only edit your own comments");
        }

        comment.setContent(request.getContent());
        comment.setIsEdited(true);
        return mapCommentToResponse(commentRepository.save(comment));
    }

    @Transactional
    public void deleteComment(Long commentId, String userEmail) {
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment not found"));

        if (!comment.getAuthor().getEmail().equals(userEmail)) {
            throw new ForbiddenException("You can only delete your own comments");
        }

        commentRepository.delete(comment);
    }

    private CommentDto.CommentResponse mapCommentToResponse(Comment comment) {
        return CommentDto.CommentResponse.builder()
                .id(comment.getId())
                .content(comment.getContent())
                .author(mapUserToResponse(comment.getAuthor()))
                .isEdited(comment.getIsEdited())
                .taskId(comment.getTask().getId())
                .createdAt(comment.getCreatedAt())
                .updatedAt(comment.getUpdatedAt())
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
