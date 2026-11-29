package com.inspecio.inspection;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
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
import com.inspecio.job.JobRepository;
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
    private static final SecureRandom RANDOM = new SecureRandom();

    private final JobMapper jobMapper;
    private final JobRepository jobs;

    public ReportService(InspectionItemRepository items, JobService jobService, UserService users, JobMapper jobMapper,
            JobRepository jobs) {
        this.items = items;
        this.jobService = jobService;
        this.users = users;
        this.jobMapper = jobMapper;
        this.jobs = jobs;
    }

    @Transactional(readOnly = true)
    public ReportResponse build(Long userId, Long jobId) {
        User user = users.require(userId);
        Job job = jobService.load(jobId);
        JobAccess.requireParticipant(user, job);
        requireCompleted(job);
        return build(job, jobMapper.toResponse(job, user));
    }

    /** Read-only report for anyone holding the share link. Contact and payment details are omitted. */
    @Transactional(readOnly = true)
    public ReportResponse buildPublic(String shareToken) {
        Job job = jobs.findByShareToken(shareToken)
                .filter(j -> j.getStatus() == JobStatus.COMPLETED)
                .orElseThrow(() -> ApiException.notFound("Report"));
        return build(job, jobMapper.toPublicResponse(job));
    }

    /** Creates (or returns the existing) share link token. Only the client who owns the job can share it. */
    @Transactional
    public ShareResponse share(Long userId, Long jobId) {
        User user = users.require(userId);
        Job job = jobService.load(jobId);
        JobAccess.requireOwner(user, job);
        requireCompleted(job);
        if (job.getShareToken() == null) {
            byte[] bytes = new byte[24];
            RANDOM.nextBytes(bytes);
            job.setShareToken(Base64.getUrlEncoder().withoutPadding().encodeToString(bytes));
            job.setSharedAt(Instant.now());
        }
        return new ShareResponse(job.getShareToken(), job.getSharedAt());
    }

    @Transactional
    public void revokeShare(Long userId, Long jobId) {
        User user = users.require(userId);
        Job job = jobService.load(jobId);
        JobAccess.requireOwner(user, job);
        job.setShareToken(null);
        job.setSharedAt(null);
    }

    public record ShareResponse(String token, Instant sharedAt) {
    }

    private static void requireCompleted(Job job) {
        if (job.getStatus() != JobStatus.COMPLETED) {
            throw ApiException.conflict("The report is available once the final check has been submitted");
        }
    }

    private ReportResponse build(Job job, com.inspecio.job.JobDtos.JobResponse jobResponse) {
        Long jobId = job.getId();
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
        return new ReportResponse(jobResponse, rows, summary, Instant.now());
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
