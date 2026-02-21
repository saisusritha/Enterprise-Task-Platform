package com.taskplatform.repository;

import com.taskplatform.entity.Board;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BoardRepository extends JpaRepository<Board, Long> {
    List<Board> findByProjectIdOrderByPositionAsc(Long projectId);
    boolean existsByNameAndProjectId(String name, Long projectId);
}
