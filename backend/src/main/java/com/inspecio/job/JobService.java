package com.inspecio.job;

import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

import com.inspecio.common.ApiException;
import com.inspecio.inspection.CheckType;
import com.inspecio.job.JobDtos.CreateJobRequest;
import com.inspecio.job.JobDtos.JobResponse;
import com.inspecio.job.JobDtos.ProposeVisitRequest;
import com.inspecio.notification.NotificationService;
import com.inspecio.notification.NotificationType;
import com.inspecio.payment.Payment;
import com.inspecio.payment.PaymentGateway;
import com.inspecio.payment.PaymentStatus;
import com.inspecio.storage.StorageService;
import com.inspecio.user.User;
import com.inspecio.user.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class JobService {

    static final int MAX_IMAGES = 12;

    /** Times in notification text. The UI shows times in the viewer's own zone. */
    private static final DateTimeFormatter VISIT_TIME = DateTimeFormatter
            .ofPattern("EEE d MMM yyyy, h:mm a z", Locale.ENGLISH)
            .withZone(ZoneId.of("Asia/Kolkata"));

    private final JobRepository jobs;
    private final UserService users;
    private final PaymentGateway paymentGateway;
    private final StorageService storage;
    private final JobMapper mapper;
    private final NotificationService notifications;

    public JobService(JobRepository jobs, UserService users, PaymentGateway paymentGateway, StorageService storage,
            JobMapper mapper, NotificationService notifications) {
        this.jobs = jobs;
        this.users = users;
        this.paymentGateway = paymentGateway;
        this.storage = storage;
        this.mapper = mapper;
        this.notifications = notifications;
    }

    @Transactional
    public JobResponse create(Long clientId, CreateJobRequest request) {
        User client = users.require(clientId);
        requireVerifiedEmail(client, "book an inspection");
        List<String> places = request.places() == null ? List.of()
                : request.places().stream().map(String::trim).filter(StringUtils::hasText).distinct().toList();
        if (request.packageType().customPlaces() && places.isEmpty()) {
            throw ApiException.badRequest("The " + request.packageType().displayName()
                    + " package needs at least one place to inspect");
        }
        if (!request.packageType().customPlaces()) {
            places = List.of();
        }

        Job job = new Job(client, request.packageType(), request.address().trim(), blankToNull(request.gpsLink()),
                blankToNull(request.notes()), places);
        if (request.preferredVisitAt() != null) {
            job.proposeVisit(CheckType.INITIAL, request.preferredVisitAt(), client.getRole(), null);
        }

        Payment payment = new Payment();
        payment.setJob(job);
        payment.setAmount(job.getPrice());
        payment.setMethod(request.paymentMethod());
        payment.setStatus(PaymentStatus.PAID);
        payment.setReference(paymentGateway.charge(job.getPrice(), request.paymentMethod()));
        payment.setPaidAt(Instant.now());
        job.setPayment(payment);

        jobs.save(job);
        return mapper.toResponse(job, client);
    }

    @Transactional
    public JobResponse addImages(Long clientId, Long jobId, List<MultipartFile> files) {
        User client = users.require(clientId);
        Job job = load(jobId);
        JobAccess.requireOwner(client, job);
        if (job.getStatus() == JobStatus.COMPLETED || job.getStatus() == JobStatus.CANCELLED) {
            throw ApiException.conflict("Photos can no longer be added to this job");
        }
        if (files == null || files.isEmpty()) {
            throw ApiException.badRequest("Select at least one photo");
        }
        if (job.getImages().size() + files.size() > MAX_IMAGES) {
            throw ApiException.badRequest("A job can have at most " + MAX_IMAGES + " photos");
        }
        files.forEach(file -> job.addImage(storage.storeImage(file, "jobs")));
        return mapper.toResponse(job, client);
    }

    @Transactional(readOnly = true)
    public List<JobResponse> listMine(Long userId) {
        User user = users.require(userId);
        List<Job> result = user.isClient()
                ? jobs.findByClientIdOrderByPostedAtDesc(userId)
                : jobs.findByInspectorIdOrderByPostedAtDesc(userId);
        return result.stream().map(job -> mapper.toResponse(job, user)).toList();
    }

    @Transactional(readOnly = true)
    public List<JobResponse> listAvailable(Long inspectorId) {
        User inspector = users.require(inspectorId);
        requireApprovedInspector(inspector);
        return jobs.findByStatusOrderByPostedAtAsc(JobStatus.LISTED).stream()
                .map(job -> mapper.toResponse(job, inspector))
                .toList();
    }

    @Transactional(readOnly = true)
    public JobResponse get(Long userId, Long jobId) {
        User user = users.require(userId);
        Job job = load(jobId);
        JobAccess.requireView(user, job);
        return mapper.toResponse(job, user);
    }

    @Transactional
    public JobResponse accept(Long inspectorId, Long jobId) {
        User inspector = users.require(inspectorId);
        requireApprovedInspector(inspector);
        requireVerifiedEmail(inspector, "accept jobs");
        Job job = load(jobId);
        JobAccess.requireView(inspector, job);
        job.accept(inspector);
        // Flush now so a concurrent accept fails on the version check inside this request.
        jobs.saveAndFlush(job);
        notifications.notify(job.getClient(), NotificationType.JOB_ACCEPTED, "An inspector accepted your job",
                inspector.getFullName() + " will inspect " + job.getAddress() + "."
                        + job.visit(CheckType.INITIAL).map(v -> " Please wait for them to confirm your preferred visit time.")
                                .orElse(" Agree a time for the move-in visit from the job page."),
                job.getId());
        return mapper.toResponse(job, inspector);
    }

    @Transactional
    public JobResponse cancel(Long clientId, Long jobId) {
        User client = users.require(clientId);
        Job job = load(jobId);
        JobAccess.requireOwner(client, job);
        job.cancel();
        Payment payment = job.getPayment();
        if (payment != null && payment.getStatus() == PaymentStatus.PAID) {
            paymentGateway.refund(payment.getReference());
            payment.setStatus(PaymentStatus.REFUNDED);
        }
        jobs.saveAndFlush(job);
        return mapper.toResponse(job, client);
    }

    @Transactional
    public JobResponse proposeVisit(Long userId, Long jobId, CheckType checkType, ProposeVisitRequest request) {
        User user = users.require(userId);
        Job job = load(jobId);
        requireScheduler(user, job);
        Visit visit = job.proposeVisit(checkType, request.scheduledAt(), user.getRole(), blankToNull(request.note()));
        jobs.saveAndFlush(job);
        otherParty(job, user).ifPresent(other -> notifications.notify(other, NotificationType.VISIT_PROPOSED,
                visitLabel(checkType) + " time proposed",
                user.getFullName() + " proposed " + VISIT_TIME.format(visit.getScheduledAt()) + " for the "
                        + visitLabel(checkType).toLowerCase(Locale.ROOT) + " at " + job.getAddress()
                        + ". Confirm it or suggest another time.",
                job.getId()));
        return mapper.toResponse(job, user);
    }

    @Transactional
    public JobResponse confirmVisit(Long userId, Long jobId, CheckType checkType) {
        User user = users.require(userId);
        Job job = load(jobId);
        requireScheduler(user, job);
        if (job.getInspector() == null) {
            throw ApiException.conflict("A visit can be confirmed once an inspector has accepted the job");
        }
        Visit visit = job.confirmVisit(checkType, user.getRole());
        jobs.saveAndFlush(job);
        otherParty(job, user).ifPresent(other -> notifications.notify(other, NotificationType.VISIT_CONFIRMED,
                visitLabel(checkType) + " confirmed",
                user.getFullName() + " confirmed the " + visitLabel(checkType).toLowerCase(Locale.ROOT) + " on "
                        + VISIT_TIME.format(visit.getScheduledAt()) + " at " + job.getAddress() + ".",
                job.getId()));
        return mapper.toResponse(job, user);
    }

    /** Loads a job for other services in the same transaction. */
    public Job load(Long jobId) {
        return jobs.findWithDetailsById(jobId).orElseThrow(() -> ApiException.notFound("Job"));
    }

    static String visitLabel(CheckType type) {
        return type == CheckType.INITIAL ? "Move-in visit" : "Move-out visit";
    }

    private static void requireScheduler(User user, Job job) {
        JobAccess.requireView(user, job);
        if (!job.isOwnedBy(user) && !job.isAssignedTo(user)) {
            throw ApiException.forbidden("Only the client and the assigned inspector can schedule visits");
        }
    }

    private static java.util.Optional<User> otherParty(Job job, User actor) {
        return java.util.Optional.ofNullable(job.isOwnedBy(actor) ? job.getInspector() : job.getClient());
    }

    static void requireVerifiedEmail(User user, String action) {
        if (!user.isEmailVerified()) {
            throw ApiException.forbidden("Verify your email address before you " + action);
        }
    }

    static void requireApprovedInspector(User inspector) {
        if (!inspector.isInspectorVerified()) {
            throw ApiException.forbidden("Your inspector account is awaiting approval by our team");
        }
    }

    private static String blankToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
