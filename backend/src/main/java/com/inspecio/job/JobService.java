package com.inspecio.job;

import java.time.Instant;
import java.util.List;

import com.inspecio.common.ApiException;
import com.inspecio.job.JobDtos.CreateJobRequest;
import com.inspecio.job.JobDtos.JobResponse;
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

    private final JobRepository jobs;
    private final UserService users;
    private final PaymentGateway paymentGateway;
    private final StorageService storage;
    private final JobMapper mapper;

    public JobService(JobRepository jobs, UserService users, PaymentGateway paymentGateway, StorageService storage,
            JobMapper mapper) {
        this.jobs = jobs;
        this.users = users;
        this.paymentGateway = paymentGateway;
        this.storage = storage;
        this.mapper = mapper;
    }

    @Transactional
    public JobResponse create(Long clientId, CreateJobRequest request) {
        User client = users.require(clientId);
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
        Job job = load(jobId);
        JobAccess.requireView(inspector, job);
        job.accept(inspector);
        // Flush now so a concurrent accept fails on the version check inside this request.
        jobs.saveAndFlush(job);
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

    /** Loads a job for other services in the same transaction. */
    public Job load(Long jobId) {
        return jobs.findWithDetailsById(jobId).orElseThrow(() -> ApiException.notFound("Job"));
    }

    private static String blankToNull(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}
