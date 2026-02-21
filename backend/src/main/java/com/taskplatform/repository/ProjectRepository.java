package com.taskplatform.repository;

import com.taskplatform.entity.Project;
import com.taskplatform.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByOwner(User owner);

    @Query("SELECT DISTINCT p FROM Project p WHERE p.owner = :user OR :user MEMBER OF p.members")
    List<Project> findAllByUser(User user);

    Optional<Project> findByKeyPrefix(String keyPrefix);
    boolean existsByKeyPrefix(String keyPrefix);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.column.board.project.id = :projectId")
    Long countTasksByProjectId(Long projectId);
}
