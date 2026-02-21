package com.taskplatform.controller;

import com.taskplatform.dto.ApiResponse;
import com.taskplatform.dto.BoardDto;
import com.taskplatform.service.BoardService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/boards")
@RequiredArgsConstructor
public class BoardController {
    private final BoardService boardService;

    @PostMapping
    public ResponseEntity<ApiResponse<BoardDto.BoardResponse>> createBoard(@Valid @RequestBody BoardDto.CreateRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Board created", boardService.createBoard(request)));
    }

    @GetMapping("/project/{projectId}")
    public ResponseEntity<ApiResponse<List<BoardDto.BoardResponse>>> getBoardsByProject(@PathVariable Long projectId) {
        return ResponseEntity.ok(ApiResponse.success(boardService.getBoardsByProject(projectId)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<BoardDto.BoardResponse>> getBoard(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(boardService.getBoardById(id)));
    }

    @PostMapping("/columns")
    public ResponseEntity<ApiResponse<BoardDto.ColumnResponse>> createColumn(@Valid @RequestBody BoardDto.ColumnCreateRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Column created", boardService.createColumn(request)));
    }

    @DeleteMapping("/columns/{columnId}")
    public ResponseEntity<ApiResponse<Void>> deleteColumn(@PathVariable Long columnId) {
        boardService.deleteColumn(columnId);
        return ResponseEntity.ok(ApiResponse.success("Column deleted", null));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteBoard(@PathVariable Long id) {
        boardService.deleteBoard(id);
        return ResponseEntity.ok(ApiResponse.success("Board deleted", null));
    }
}
