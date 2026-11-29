package com.inspecio.review;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {

    boolean existsByJobId(Long jobId);

    @EntityGraph(attributePaths = "client")
    List<Review> findByInspectorIdOrderByCreatedAtDesc(Long inspectorId, Pageable pageable);
}
