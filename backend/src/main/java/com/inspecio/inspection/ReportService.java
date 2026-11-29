package com.inspecio.inspection;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import com.inspecio.common.ApiException;
import com.inspecio.inspection.InspectionDtos.ItemResponse;
import com.inspecio.inspection.InspectionDtos.ReportResponse;
import com.inspecio.inspection.InspectionDtos.ReportRow;
import com.inspecio.inspection.InspectionDtos.ReportSummary;
import com.inspecio.job.Job;
import com.inspecio.job.JobAccess;
import com.inspecio.job.JobMapper;
import com.inspecio.job.JobService;
import com.inspecio.job.JobStatus;
import com.inspecio.user.User;
import com.inspecio.user.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Builds the move-in vs move-out comparison. Rows are paired by explicit link, never by list position. */
@Service
public class ReportService {

    private final InspectionItemRepository items;
    private final JobService jobService;
    private final UserService users;
    private final JobMapper jobMapper;

    public ReportService(InspectionItemRepository items, JobService jobService, UserService users, JobMapper jobMapper) {
        this.items = items;
        this.jobService = jobService;
        this.users = users;
        this.jobMapper = jobMapper;
    }

    @Transactional(readOnly = true)
    public ReportResponse build(Long userId, Long jobId) {
        User user = users.require(userId);
        Job job = jobService.load(jobId);
        JobAccess.requireView(user, job);
        if (!job.isOwnedBy(user) && !job.isAssignedTo(user)) {
            throw ApiException.notFound("Job");
        }
        if (job.getStatus() != JobStatus.COMPLETED) {
            throw ApiException.conflict("The report is available once the final check has been submitted");
        }

        List<InspectionItem> all = items.findByJobIdOrderByIdAsc(jobId);
        Map<Long, InspectionItem> finalByInitialId = all.stream()
                .filter(i -> i.getCheckType() == CheckType.FINAL && i.getInitialItem() != null)
                .collect(Collectors.toMap(i -> i.getInitialItem().getId(), Function.identity()));

        List<ReportRow> rows = new ArrayList<>();
        for (InspectionItem item : all) {
            if (item.getCheckType() == CheckType.INITIAL) {
                rows.add(row(item.getItemName(), item, finalByInitialId.get(item.getId())));
            }
        }
        for (InspectionItem item : all) {
            if (item.getCheckType() == CheckType.FINAL && item.getInitialItem() == null) {
                rows.add(row(item.getItemName(), null, item));
            }
        }

        ReportSummary summary = new ReportSummary(rows.size(),
                count(rows, Assessment.Outcome.IMPROVED),
                count(rows, Assessment.Outcome.UNCHANGED),
                count(rows, Assessment.Outcome.DETERIORATED),
                count(rows, Assessment.Outcome.NEW_FINDING));
        return new ReportResponse(jobMapper.toResponse(job, user), rows, summary, Instant.now());
    }

    private static ReportRow row(String name, InspectionItem initial, InspectionItem last) {
        Assessment assessment = Assessment.compare(
                initial == null ? null : initial.getCondition(),
                last == null ? null : last.getCondition());
        return new ReportRow(name,
                initial == null ? null : ItemResponse.from(initial),
                last == null ? null : ItemResponse.from(last),
                assessment, assessment.label(), assessment.outcome());
    }

    private static int count(List<ReportRow> rows, Assessment.Outcome outcome) {
        return (int) rows.stream().filter(r -> r.outcome() == outcome).count();
    }
}
