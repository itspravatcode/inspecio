package com.inspecio.inspection;

import java.util.List;

import com.inspecio.inspection.InspectionDtos.CreateItemRequest;
import com.inspecio.inspection.InspectionDtos.ItemResponse;
import com.inspecio.inspection.InspectionDtos.ReportResponse;
import com.inspecio.job.JobDtos.JobResponse;
import com.inspecio.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/jobs/{jobId}")
public class InspectionController {

    private final InspectionService inspectionService;
    private final ReportService reportService;

    public InspectionController(InspectionService inspectionService, ReportService reportService) {
        this.inspectionService = inspectionService;
        this.reportService = reportService;
    }

    @GetMapping("/items")
    public List<ItemResponse> list(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId,
            @RequestParam(required = false) CheckType checkType) {
        return inspectionService.list(CurrentUser.id(jwt), jobId, checkType);
    }

    /** Multipart: an {@code item} JSON part plus an optional {@code photo} file part. */
    @PostMapping(path = "/items", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('INSPECTOR')")
    public ItemResponse add(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId,
            @Valid @RequestPart("item") CreateItemRequest item,
            @RequestPart(value = "photo", required = false) MultipartFile photo) {
        return inspectionService.add(CurrentUser.id(jwt), jobId, item, photo);
    }

    @DeleteMapping("/items/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('INSPECTOR')")
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId, @PathVariable Long itemId) {
        inspectionService.delete(CurrentUser.id(jwt), jobId, itemId);
    }

    @PostMapping("/checks/{checkType}/complete")
    @PreAuthorize("hasRole('INSPECTOR')")
    public JobResponse complete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId,
            @PathVariable CheckType checkType) {
        return inspectionService.complete(CurrentUser.id(jwt), jobId, checkType);
    }

    @GetMapping("/report")
    public ReportResponse report(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId) {
        return reportService.build(CurrentUser.id(jwt), jobId);
    }

    /** Creates a public read-only link to the completed report (idempotent). */
    @PostMapping("/report/share")
    @PreAuthorize("hasRole('CLIENT')")
    public ReportService.ShareResponse share(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId) {
        return reportService.share(CurrentUser.id(jwt), jobId);
    }

    @DeleteMapping("/report/share")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('CLIENT')")
    public void revokeShare(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId) {
        reportService.revokeShare(CurrentUser.id(jwt), jobId);
    }
}
