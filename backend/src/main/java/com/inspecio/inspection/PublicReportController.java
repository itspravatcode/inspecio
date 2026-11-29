package com.inspecio.inspection;

import com.inspecio.inspection.InspectionDtos.ReportResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

/** Unauthenticated access to shared reports. The token is the only credential. */
@RestController
public class PublicReportController {

    private final ReportService reportService;

    public PublicReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/api/public/reports/{token}")
    public ReportResponse report(@PathVariable String token) {
        return reportService.buildPublic(token);
    }
}
