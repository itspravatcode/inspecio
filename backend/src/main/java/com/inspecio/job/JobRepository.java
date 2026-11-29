package com.inspecio.job;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface JobRepository extends JpaRepository<Job, Long> {

    @EntityGraph(attributePaths = {"client", "inspector"})
    List<Job> findByClientIdOrderByPostedAtDesc(Long clientId);

    @EntityGraph(attributePaths = {"client", "inspector"})
    List<Job> findByInspectorIdOrderByPostedAtDesc(Long inspectorId);

    @EntityGraph(attributePaths = {"client"})
    List<Job> findByStatusOrderByPostedAtAsc(JobStatus status);

    @EntityGraph(attributePaths = {"client", "inspector", "payment"})
    Optional<Job> findWithDetailsById(Long id);

    @EntityGraph(attributePaths = {"client", "inspector"})
    Optional<Job> findByShareToken(String shareToken);

    // --- admin ---

    @EntityGraph(attributePaths = {"client", "inspector"})
    Page<Job> findAllBy(Pageable pageable);

    @EntityGraph(attributePaths = {"client", "inspector"})
    Page<Job> findByStatus(JobStatus status, Pageable pageable);

    long countByStatus(JobStatus status);

    @Query("select coalesce(sum(p.amount), 0) from Payment p where p.status = com.inspecio.payment.PaymentStatus.PAID")
    BigDecimal totalRevenue();
}
