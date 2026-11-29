package com.inspecio.job;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JobRepository extends JpaRepository<Job, Long> {

    @EntityGraph(attributePaths = {"client", "inspector"})
    List<Job> findByClientIdOrderByPostedAtDesc(Long clientId);

    @EntityGraph(attributePaths = {"client", "inspector"})
    List<Job> findByInspectorIdOrderByPostedAtDesc(Long inspectorId);

    @EntityGraph(attributePaths = {"client"})
    List<Job> findByStatusOrderByPostedAtAsc(JobStatus status);

    @EntityGraph(attributePaths = {"client", "inspector", "payment"})
    Optional<Job> findWithDetailsById(Long id);
}
