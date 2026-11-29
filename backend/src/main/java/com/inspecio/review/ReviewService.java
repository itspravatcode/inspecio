package com.inspecio.review;

import com.inspecio.common.ApiException;
import com.inspecio.job.Job;
import com.inspecio.job.JobAccess;
import com.inspecio.job.JobDtos.ReviewResponse;
import com.inspecio.job.JobService;
import com.inspecio.job.JobStatus;
import com.inspecio.notification.NotificationService;
import com.inspecio.notification.NotificationType;
import com.inspecio.review.ReviewDtos.CreateReviewRequest;
import com.inspecio.review.ReviewDtos.InspectorProfile;
import com.inspecio.review.ReviewDtos.PublicReview;
import com.inspecio.user.User;
import com.inspecio.user.UserRepository;
import com.inspecio.user.UserService;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class ReviewService {

    private final ReviewRepository reviews;
    private final JobService jobService;
    private final UserService users;
    private final UserRepository userRepository;
    private final NotificationService notifications;

    public ReviewService(ReviewRepository reviews, JobService jobService, UserService users,
            UserRepository userRepository, NotificationService notifications) {
        this.reviews = reviews;
        this.jobService = jobService;
        this.users = users;
        this.userRepository = userRepository;
        this.notifications = notifications;
    }

    @Transactional
    public ReviewResponse create(Long clientId, Long jobId, CreateReviewRequest request) {
        User client = users.require(clientId);
        Job job = jobService.load(jobId);
        JobAccess.requireOwner(client, job);
        if (job.getStatus() != JobStatus.COMPLETED) {
            throw ApiException.conflict("You can review the inspector once the job is completed");
        }
        if (reviews.existsByJobId(jobId)) {
            throw ApiException.conflict("You have already reviewed this job");
        }
        String comment = StringUtils.hasText(request.comment()) ? request.comment().trim() : null;
        Review review = reviews.save(new Review(job, request.rating(), comment));
        User inspector = job.getInspector();
        inspector.addRating(request.rating());
        userRepository.save(inspector);
        notifications.notify(inspector, NotificationType.REVIEW_RECEIVED,
                "You received a " + request.rating() + "-star review",
                client.getFullName().split("\\s+")[0] + " rated your inspection at " + job.getAddress() + " "
                        + request.rating() + "/5" + (comment != null ? ": \"" + comment + "\"" : "."),
                job.getId());
        return ReviewResponse.from(review);
    }

    @Transactional(readOnly = true)
    public InspectorProfile inspectorProfile(Long viewerId, Long inspectorId) {
        users.require(viewerId);
        User inspector = userRepository.findById(inspectorId)
                .filter(User::isInspector)
                .orElseThrow(() -> ApiException.notFound("Inspector"));
        return new InspectorProfile(inspector.getId(), inspector.getFullName(), inspector.getPhotoUrl(),
                inspector.getEmployeeNo(), inspector.getCreatedAt(), inspector.averageRating(),
                inspector.getRatingCount(),
                reviews.findByInspectorIdOrderByCreatedAtDesc(inspectorId, PageRequest.of(0, 20)).stream()
                        .map(PublicReview::from).toList());
    }
}
