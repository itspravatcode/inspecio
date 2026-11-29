package com.inspecio.job;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

import com.inspecio.common.ApiException;
import com.inspecio.payment.Payment;
import com.inspecio.user.User;
import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.OrderBy;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import jakarta.persistence.Version;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Aggregate root for an inspection request. State transitions live here so that the
 * lifecycle rules are enforced in one place regardless of which service drives them.
 */
@Entity
@Table(name = "jobs")
@Getter
@Setter
@NoArgsConstructor
public class Job {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "client_id")
    private User client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "inspector_id")
    private User inspector;

    @Enumerated(EnumType.STRING)
    @Column(name = "package_type", nullable = false, length = 20)
    private PackageType packageType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private JobStatus status = JobStatus.LISTED;

    @Column(nullable = false, length = 500)
    private String address;

    @Column(name = "gps_link", length = 1000)
    private String gpsLink;

    @Column(length = 2000)
    private String notes;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    @ElementCollection
    @CollectionTable(name = "job_places", joinColumns = @JoinColumn(name = "job_id"))
    @OrderColumn(name = "place_order")
    @Column(name = "place", nullable = false, length = 200)
    private List<String> places = new ArrayList<>();

    @OneToMany(mappedBy = "job", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id")
    private List<JobImage> images = new ArrayList<>();

    @OneToOne(mappedBy = "job", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Payment payment;

    @Column(name = "posted_at", nullable = false)
    private Instant postedAt;

    @Column(name = "accepted_at")
    private Instant acceptedAt;

    @Column(name = "initial_check_completed_at")
    private Instant initialCheckCompletedAt;

    @Column(name = "final_check_completed_at")
    private Instant finalCheckCompletedAt;

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    @Version
    private long version;

    public Job(User client, PackageType packageType, String address, String gpsLink, String notes, List<String> places) {
        this.client = client;
        this.packageType = packageType;
        this.address = address;
        this.gpsLink = gpsLink;
        this.notes = notes;
        this.places = new ArrayList<>(places);
        this.price = packageType.priceFor(places.size());
        this.postedAt = Instant.now();
    }

    public void addImage(String url) {
        images.add(new JobImage(this, url));
    }

    public void accept(User acceptingInspector) {
        requireStatus(JobStatus.LISTED, "This job is no longer available");
        this.inspector = acceptingInspector;
        this.status = JobStatus.ACCEPTED;
        this.acceptedAt = Instant.now();
    }

    public void completeInitialCheck() {
        requireStatus(JobStatus.ACCEPTED, "The initial check can only be completed once, after the job is accepted");
        this.status = JobStatus.INITIAL_CHECK_DONE;
        this.initialCheckCompletedAt = Instant.now();
    }

    public void completeFinalCheck() {
        requireStatus(JobStatus.INITIAL_CHECK_DONE, "The final check can only be completed after the initial check");
        this.status = JobStatus.COMPLETED;
        this.finalCheckCompletedAt = Instant.now();
    }

    public void cancel() {
        requireStatus(JobStatus.LISTED, "Only jobs that have not been accepted yet can be cancelled");
        this.status = JobStatus.CANCELLED;
        this.cancelledAt = Instant.now();
    }

    public boolean isOwnedBy(User user) {
        return client.getId().equals(user.getId());
    }

    public boolean isAssignedTo(User user) {
        return inspector != null && inspector.getId().equals(user.getId());
    }

    private void requireStatus(JobStatus expected, String message) {
        if (status != expected) {
            throw ApiException.conflict(message);
        }
    }
}
