package com.inspecio.admin;

import java.util.EnumMap;
import java.util.Locale;
import java.util.Map;

import com.inspecio.admin.AdminDtos.PageResponse;
import com.inspecio.admin.AdminDtos.Stats;
import com.inspecio.common.ApiException;
import com.inspecio.job.JobDtos.JobResponse;
import com.inspecio.job.JobMapper;
import com.inspecio.job.JobRepository;
import com.inspecio.job.JobStatus;
import com.inspecio.notification.NotificationService;
import com.inspecio.notification.NotificationType;
import com.inspecio.user.Role;
import com.inspecio.user.TokenPurpose;
import com.inspecio.user.User;
import com.inspecio.user.UserDtos.UserResponse;
import com.inspecio.user.UserRepository;
import com.inspecio.user.UserService;
import com.inspecio.user.UserTokenService;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class AdminService {

    private static final int MAX_PAGE_SIZE = 100;

    private final UserRepository userRepository;
    private final JobRepository jobs;
    private final UserService users;
    private final UserTokenService tokens;
    private final JobMapper jobMapper;
    private final NotificationService notifications;

    public AdminService(UserRepository userRepository, JobRepository jobs, UserService users, UserTokenService tokens,
            JobMapper jobMapper, NotificationService notifications) {
        this.userRepository = userRepository;
        this.jobs = jobs;
        this.users = users;
        this.tokens = tokens;
        this.jobMapper = jobMapper;
        this.notifications = notifications;
    }

    @Transactional(readOnly = true)
    public Stats stats() {
        Map<JobStatus, Long> byStatus = new EnumMap<>(JobStatus.class);
        for (JobStatus status : JobStatus.values()) {
            byStatus.put(status, jobs.countByStatus(status));
        }
        long ratingCount = userRepository.sumRatingCount();
        Double average = ratingCount == 0 ? null
                : Math.round(userRepository.sumRatingTotal() * 10.0 / ratingCount) / 10.0;
        return new Stats(userRepository.countByRole(Role.CLIENT), userRepository.countByRole(Role.INSPECTOR),
                userRepository.countByRoleAndInspectorVerifiedFalse(Role.INSPECTOR), byStatus, jobs.totalRevenue(),
                average, ratingCount);
    }

    /** Lists users, newest first, filtered by role, pending approval, and a name/email search. */
    @Transactional(readOnly = true)
    public PageResponse<UserResponse> users(Role role, boolean pendingOnly, String query, int page, int size) {
        Specification<User> spec = (root, cq, cb) -> {
            var predicates = new java.util.ArrayList<Predicate>();
            if (role != null) {
                predicates.add(cb.equal(root.get("role"), role));
            }
            if (pendingOnly) {
                predicates.add(cb.equal(root.get("role"), Role.INSPECTOR));
                predicates.add(cb.isFalse(root.get("inspectorVerified")));
            }
            if (StringUtils.hasText(query)) {
                String like = "%" + query.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(cb.or(cb.like(cb.lower(root.get("fullName")), like),
                        cb.like(cb.lower(root.get("email")), like)));
            }
            return cb.and(predicates.toArray(Predicate[]::new));
        };
        return PageResponse.of(userRepository.findAll(spec, pageable(page, size, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(UserResponse::from));
    }

    @Transactional
    public UserResponse setInspectorApproved(Long adminId, Long userId, boolean approved) {
        User target = loadOther(adminId, userId);
        if (!target.isInspector()) {
            throw ApiException.badRequest("Only inspector accounts need approval");
        }
        boolean changed = target.isInspectorVerified() != approved;
        target.setInspectorVerified(approved);
        if (changed && approved) {
            notifications.notify(target, NotificationType.ACCOUNT_VERIFIED, "Your inspector account is approved",
                    "You can now browse the job board and accept inspection jobs.", null);
        }
        return UserResponse.from(target);
    }

    @Transactional
    public UserResponse setActive(Long adminId, Long userId, boolean active) {
        User target = loadOther(adminId, userId);
        if (target.isAdmin()) {
            throw ApiException.badRequest("Admin accounts cannot be deactivated here");
        }
        target.setActive(active);
        if (!active) {
            // Ends every session immediately; access tokens are also rejected on the next request.
            tokens.revokeAll(target, TokenPurpose.REFRESH);
            notifications.email(target, "Your Inspecio account has been deactivated",
                    "Hi " + target.getFullName() + ",\n\nYour account has been deactivated by an administrator. "
                            + "Reply to this email if you think this is a mistake.");
        }
        return UserResponse.from(target);
    }

    @Transactional(readOnly = true)
    public PageResponse<JobResponse> jobs(Long adminId, JobStatus status, int page, int size) {
        User admin = users.require(adminId);
        Pageable pageable = pageable(page, size, Sort.by(Sort.Direction.DESC, "postedAt"));
        var result = status == null ? jobs.findAllBy(pageable) : jobs.findByStatus(status, pageable);
        return PageResponse.of(result.map(job -> jobMapper.toResponse(job, admin)));
    }

    private User loadOther(Long adminId, Long userId) {
        if (adminId.equals(userId)) {
            throw ApiException.badRequest("You cannot change your own account here");
        }
        return userRepository.findById(userId).orElseThrow(() -> ApiException.notFound("User"));
    }

    private static Pageable pageable(int page, int size, Sort sort) {
        return PageRequest.of(Math.max(page, 0), Math.clamp(size, 1, MAX_PAGE_SIZE), sort);
    }
}
