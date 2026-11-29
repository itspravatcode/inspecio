package com.inspecio.admin;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import com.inspecio.job.JobStatus;
import org.springframework.data.domain.Page;

public final class AdminDtos {

    private AdminDtos() {
    }

    public record Stats(long clients, long inspectors, long pendingInspectors, Map<JobStatus, Long> jobsByStatus,
            BigDecimal revenue, Double averageRating, long reviewCount) {
    }

    /** Page wrapper with a stable JSON shape (Spring's Page serialization is not a public contract). */
    public record PageResponse<T>(List<T> items, int page, int size, long totalItems, int totalPages) {

        public static <T> PageResponse<T> of(Page<T> page) {
            return new PageResponse<>(page.getContent(), page.getNumber(), page.getSize(), page.getTotalElements(),
                    page.getTotalPages());
        }
    }
}
