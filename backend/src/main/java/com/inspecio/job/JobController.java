package com.inspecio.job;

import java.util.Arrays;
import java.util.List;

import com.inspecio.inspection.CheckType;
import com.inspecio.job.JobDtos.CreateJobRequest;
import com.inspecio.job.JobDtos.ProposeVisitRequest;
import com.inspecio.job.JobDtos.JobResponse;
import com.inspecio.job.JobDtos.PackageResponse;
import com.inspecio.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
public class JobController {

    private final JobService jobService;

    public JobController(JobService jobService) {
        this.jobService = jobService;
    }

    @GetMapping("/api/pricing")
    public List<PackageResponse> pricing() {
        return Arrays.stream(PackageType.values()).map(PackageResponse::from).toList();
    }

    @PostMapping("/api/jobs")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CLIENT')")
    public JobResponse create(@AuthenticationPrincipal Jwt jwt, @Valid @RequestBody CreateJobRequest request) {
        return jobService.create(CurrentUser.id(jwt), request);
    }

    @PostMapping(path = "/api/jobs/{jobId}/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('CLIENT')")
    public JobResponse addImages(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId,
            @RequestPart("images") List<MultipartFile> images) {
        return jobService.addImages(CurrentUser.id(jwt), jobId, images);
    }

    /** Clients get the jobs they posted; inspectors get the jobs they accepted. */
    @GetMapping("/api/jobs")
    public List<JobResponse> mine(@AuthenticationPrincipal Jwt jwt) {
        return jobService.listMine(CurrentUser.id(jwt));
    }

    @GetMapping("/api/jobs/available")
    @PreAuthorize("hasRole('INSPECTOR')")
    public List<JobResponse> available(@AuthenticationPrincipal Jwt jwt) {
        return jobService.listAvailable(CurrentUser.id(jwt));
    }

    @GetMapping("/api/jobs/{jobId}")
    public JobResponse get(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId) {
        return jobService.get(CurrentUser.id(jwt), jobId);
    }

    @PostMapping("/api/jobs/{jobId}/accept")
    @PreAuthorize("hasRole('INSPECTOR')")
    public JobResponse accept(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId) {
        return jobService.accept(CurrentUser.id(jwt), jobId);
    }

    @PostMapping("/api/jobs/{jobId}/cancel")
    @PreAuthorize("hasRole('CLIENT')")
    public JobResponse cancel(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId) {
        return jobService.cancel(CurrentUser.id(jwt), jobId);
    }

    /** Proposes (or re-proposes) a time for the move-in or move-out visit. */
    @PutMapping("/api/jobs/{jobId}/visits/{checkType}")
    public JobResponse proposeVisit(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId,
            @PathVariable CheckType checkType, @Valid @RequestBody ProposeVisitRequest request) {
        return jobService.proposeVisit(CurrentUser.id(jwt), jobId, checkType, request);
    }

    @PostMapping("/api/jobs/{jobId}/visits/{checkType}/confirm")
    public JobResponse confirmVisit(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId,
            @PathVariable CheckType checkType) {
        return jobService.confirmVisit(CurrentUser.id(jwt), jobId, checkType);
    }
}
