package com.taskplatform.repository;

import com.taskplatform.entity.Task;
import com.taskplatform.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByColumnIdOrderByPositionAsc(Long columnId);
    List<Task> findByAssignee(User assignee);
    List<Task> findByReporter(User reporter);
    Optional<Task> findByTaskKey(String taskKey);

    @Query("SELECT t FROM Task t WHERE t.column.board.project.id = :projectId ORDER BY t.createdAt DESC")
    List<Task> findAllByProjectId(Long projectId);

    @Query("SELECT t FROM Task t WHERE t.assignee = :user AND t.status != 'DONE' ORDER BY t.dueDate ASC NULLS LAST")
    List<Task> findOpenTasksByAssignee(User user);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.column.board.project.id = :projectId AND t.status = :status")
    Long countByProjectIdAndStatus(Long projectId, Task.TaskStatus status);

    @Query("SELECT MAX(t.position) FROM Task t WHERE t.column.id = :columnId")
    Optional<Integer> findMaxPositionInColumn(Long columnId);
}
