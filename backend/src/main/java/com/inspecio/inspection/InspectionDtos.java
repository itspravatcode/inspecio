package com.inspecio.inspection;

import java.time.Instant;
import java.util.List;

import com.inspecio.job.JobDtos.JobResponse;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class InspectionDtos {

    private InspectionDtos() {
    }

    /**
     * A reading for one item. For a FINAL check, {@code initialItemId} links the reading to the
     * initial item it re-checks; omit it to record a new finding that did not exist at move-in.
     */
    public record CreateItemRequest(
            @NotNull CheckType checkType,
            Long initialItemId,
            @Size(max = 200) String itemName,
            @NotNull Condition condition,
            @NotBlank @Size(max = 2000) String description,
            @Size(max = 1000) String remark) {
    }

    public record ItemResponse(Long id, CheckType checkType, Long initialItemId, String itemName, Condition condition,
            String description, String remark, String photoUrl, Instant createdAt) {

        static ItemResponse from(InspectionItem item) {
            return new ItemResponse(item.getId(), item.getCheckType(),
                    item.getInitialItem() == null ? null : item.getInitialItem().getId(), item.getItemName(),
                    item.getCondition(), item.getDescription(), item.getRemark(), item.getPhotoUrl(),
                    item.getCreatedAt());
        }
    }

    public record ReportRow(String itemName, ItemResponse initial, ItemResponse last, Assessment assessment,
            String assessmentLabel, Assessment.Outcome outcome) {
    }

    public record ReportSummary(int totalItems, int improved, int unchanged, int deteriorated, int newFindings) {
    }

    public record ReportResponse(JobResponse job, List<ReportRow> rows, ReportSummary summary, Instant generatedAt) {
    }
}
