package com.inspecio.admin;

import com.inspecio.admin.AdminDtos.PageResponse;
import com.inspecio.admin.AdminDtos.Stats;
import com.inspecio.job.JobDtos.JobResponse;
import com.inspecio.job.JobStatus;
import com.inspecio.security.CurrentUser;
import com.inspecio.user.Role;
import com.inspecio.user.UserDtos.UserResponse;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Back-office endpoints. Also restricted to ADMIN at the URL level in SecurityConfig. */
@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService service;

    public AdminController(AdminService service) {
        this.service = service;
    }

    @GetMapping("/stats")
    public Stats stats() {
        return service.stats();
    }

    @GetMapping("/users")
    public PageResponse<UserResponse> users(@RequestParam(required = false) Role role,
            @RequestParam(defaultValue = "false") boolean pending, @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return service.users(role, pending, q, page, size);
    }

    @PostMapping("/users/{userId}/approve")
    public UserResponse approve(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId) {
        return service.setInspectorApproved(CurrentUser.id(jwt), userId, true);
    }

    @PostMapping("/users/{userId}/revoke-approval")
    public UserResponse revokeApproval(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId) {
        return service.setInspectorApproved(CurrentUser.id(jwt), userId, false);
    }

    @PostMapping("/users/{userId}/deactivate")
    public UserResponse deactivate(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId) {
        return service.setActive(CurrentUser.id(jwt), userId, false);
    }

    @PostMapping("/users/{userId}/activate")
    public UserResponse activate(@AuthenticationPrincipal Jwt jwt, @PathVariable Long userId) {
        return service.setActive(CurrentUser.id(jwt), userId, true);
    }

    @GetMapping("/jobs")
    public PageResponse<JobResponse> jobs(@AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) JobStatus status, @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return service.jobs(CurrentUser.id(jwt), status, page, size);
    }
}
