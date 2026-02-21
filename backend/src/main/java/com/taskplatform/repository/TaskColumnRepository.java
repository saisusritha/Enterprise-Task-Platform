package com.taskplatform.repository;

import com.taskplatform.entity.TaskColumn;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskColumnRepository extends JpaRepository<TaskColumn, Long> {
    List<TaskColumn> findByBoardIdOrderByPositionAsc(Long boardId);
    Integer countByBoardId(Long boardId);
}
