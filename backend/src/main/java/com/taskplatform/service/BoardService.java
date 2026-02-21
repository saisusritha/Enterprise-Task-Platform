package com.taskplatform.service;

import com.taskplatform.dto.BoardDto;
import com.taskplatform.dto.TaskDto;
import com.taskplatform.entity.Board;
import com.taskplatform.entity.Project;
import com.taskplatform.entity.Task;
import com.taskplatform.entity.TaskColumn;
import com.taskplatform.exception.ResourceNotFoundException;
import com.taskplatform.repository.BoardRepository;
import com.taskplatform.repository.ProjectRepository;
import com.taskplatform.repository.TaskColumnRepository;
import com.taskplatform.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class BoardService {

    private final BoardRepository boardRepository;
    private final ProjectRepository projectRepository;
    private final TaskColumnRepository taskColumnRepository;
    private final TaskRepository taskRepository;
    private final TaskService taskService;

    @CacheEvict(value = "boards", allEntries = true)
    @Transactional
    public BoardDto.BoardResponse createBoard(BoardDto.CreateRequest request) {
        Project project = projectRepository.findById(request.getProjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Project not found"));

        int boardCount = boardRepository.findByProjectIdOrderByPositionAsc(project.getId()).size();

        Board board = Board.builder()
                .name(request.getName())
                .description(request.getDescription())
                .position(boardCount)
                .project(project)
                .build();

        return mapBoardToResponse(boardRepository.save(board));
    }

    @Cacheable(value = "boards", key = "#projectId")
    @Transactional(readOnly = true)
    public List<BoardDto.BoardResponse> getBoardsByProject(Long projectId) {
        return boardRepository.findByProjectIdOrderByPositionAsc(projectId)
                .stream()
                .map(this::mapBoardToResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public BoardDto.BoardResponse getBoardById(Long boardId) {
        Board board = boardRepository.findById(boardId)
                .orElseThrow(() -> new ResourceNotFoundException("Board not found"));
        return mapBoardToResponse(board);
    }

    @CacheEvict(value = "boards", allEntries = true)
    @Transactional
    public BoardDto.ColumnResponse createColumn(BoardDto.ColumnCreateRequest request) {
        Board board = boardRepository.findById(request.getBoardId())
                .orElseThrow(() -> new ResourceNotFoundException("Board not found"));

        int columnCount = taskColumnRepository.countByBoardId(board.getId());

        TaskColumn column = TaskColumn.builder()
                .name(request.getName())
                .color(request.getColor() != null ? request.getColor() : "#6366f1")
                .wipLimit(request.getWipLimit())
                .position(columnCount)
                .board(board)
                .build();

        return mapColumnToResponse(taskColumnRepository.save(column));
    }

    @CacheEvict(value = "boards", allEntries = true)
    @Transactional
    public void deleteColumn(Long columnId) {
        TaskColumn column = taskColumnRepository.findById(columnId)
                .orElseThrow(() -> new ResourceNotFoundException("Column not found"));
        taskColumnRepository.delete(column);
    }

    @CacheEvict(value = "boards", allEntries = true)
    @Transactional
    public void deleteBoard(Long boardId) {
        Board board = boardRepository.findById(boardId)
                .orElseThrow(() -> new ResourceNotFoundException("Board not found"));
        boardRepository.delete(board);
    }

    private BoardDto.BoardResponse mapBoardToResponse(Board board) {
        List<BoardDto.ColumnResponse> columns = taskColumnRepository
                .findByBoardIdOrderByPositionAsc(board.getId())
                .stream()
                .map(this::mapColumnToResponse)
                .collect(Collectors.toList());

        return BoardDto.BoardResponse.builder()
                .id(board.getId())
                .name(board.getName())
                .description(board.getDescription())
                .position(board.getPosition())
                .projectId(board.getProject().getId())
                .projectName(board.getProject().getName())
                .columns(columns)
                .createdAt(board.getCreatedAt())
                .build();
    }

    private BoardDto.ColumnResponse mapColumnToResponse(TaskColumn column) {
        List<TaskDto.TaskResponse> tasks = taskRepository
                .findByColumnIdOrderByPositionAsc(column.getId())
                .stream()
                .map(taskService::mapTaskToResponse)
                .collect(Collectors.toList());

        return BoardDto.ColumnResponse.builder()
                .id(column.getId())
                .name(column.getName())
                .position(column.getPosition())
                .color(column.getColor())
                .wipLimit(column.getWipLimit())
                .tasks(tasks)
                .createdAt(column.getCreatedAt())
                .build();
    }
}
