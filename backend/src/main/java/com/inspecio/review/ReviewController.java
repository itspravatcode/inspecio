package com.inspecio.review;

import com.inspecio.job.JobDtos.ReviewResponse;
import com.inspecio.review.ReviewDtos.CreateReviewRequest;
import com.inspecio.review.ReviewDtos.InspectorProfile;
import com.inspecio.security.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ReviewController {

    private final ReviewService service;

    public ReviewController(ReviewService service) {
        this.service = service;
    }

    @PostMapping("/api/jobs/{jobId}/review")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('CLIENT')")
    public ReviewResponse create(@AuthenticationPrincipal Jwt jwt, @PathVariable Long jobId,
            @Valid @RequestBody CreateReviewRequest request) {
        return service.create(CurrentUser.id(jwt), jobId, request);
    }

    @GetMapping("/api/inspectors/{inspectorId}")
    public InspectorProfile inspector(@AuthenticationPrincipal Jwt jwt, @PathVariable Long inspectorId) {
        return service.inspectorProfile(CurrentUser.id(jwt), inspectorId);
    }
}
