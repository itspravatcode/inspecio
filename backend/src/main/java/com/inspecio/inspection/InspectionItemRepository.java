package com.inspecio.inspection;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface InspectionItemRepository extends JpaRepository<InspectionItem, Long> {

    List<InspectionItem> findByJobIdOrderByIdAsc(Long jobId);

    List<InspectionItem> findByJobIdAndCheckTypeOrderByIdAsc(Long jobId, CheckType checkType);

    long countByJobIdAndCheckType(Long jobId, CheckType checkType);

    boolean existsByInitialItemId(Long initialItemId);
}
