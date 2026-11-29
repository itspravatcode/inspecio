package com.inspecio.job;

import java.time.Instant;

import com.inspecio.inspection.CheckType;
import com.inspecio.user.Role;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;

/** The agreed (or proposed) time for one of the two inspection visits. */
@Entity
@Table(name = "visits")
@Getter
@NoArgsConstructor
public class Visit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "job_id")
    private Job job;

    @Enumerated(EnumType.STRING)
    @Column(name = "check_type", nullable = false, length = 10)
    private CheckType checkType;

    @Column(name = "scheduled_at", nullable = false)
    private Instant scheduledAt;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private VisitStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "proposed_by", nullable = false, length = 20)
    private Role proposedBy;

    @Column(length = 500)
    private String note;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    Visit(Job job, CheckType checkType) {
        this.job = job;
        this.checkType = checkType;
    }

    void propose(Instant at, Role by, String note) {
        this.scheduledAt = at;
        this.proposedBy = by;
        this.note = note;
        this.status = VisitStatus.PROPOSED;
        this.updatedAt = Instant.now();
    }

    void confirm() {
        this.status = VisitStatus.CONFIRMED;
        this.updatedAt = Instant.now();
    }
}
