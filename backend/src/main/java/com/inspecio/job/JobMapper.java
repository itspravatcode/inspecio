package com.inspecio.job;

import java.util.List;

import com.inspecio.job.JobDtos.ImageResponse;
import com.inspecio.job.JobDtos.JobResponse;
import com.inspecio.job.JobDtos.PartyResponse;
import com.inspecio.job.JobDtos.PaymentResponse;
import com.inspecio.job.JobDtos.ReviewResponse;
import com.inspecio.job.JobDtos.VisitResponse;
import com.inspecio.user.User;
import org.springframework.stereotype.Component;

@Component
public class JobMapper {

    public JobResponse toResponse(Job job, User viewer) {
        boolean contacts = JobAccess.canSeeContacts(viewer, job);
        boolean ownerOrAdmin = job.isOwnedBy(viewer) || viewer.isAdmin();
        return build(job, contacts, ownerOrAdmin, job.isOwnedBy(viewer));
    }

    /** View for the public share link: no contact details, payment or share token. */
    public JobResponse toPublicResponse(Job job) {
        return build(job, false, false, false);
    }

    private JobResponse build(Job job, boolean contacts, boolean payment, boolean shareToken) {
        List<ImageResponse> images = job.getImages().stream()
                .map(image -> new ImageResponse(image.getId(), image.getUrl()))
                .toList();
        List<VisitResponse> visits = job.getVisits().stream().map(VisitResponse::from).toList();
        return new JobResponse(job.getId(), job.getPackageType(), job.getPackageType().displayName(),
                job.getStatus(), job.getAddress(), job.getGpsLink(), job.getNotes(), List.copyOf(job.getPlaces()),
                job.getPrice(), PartyResponse.of(job.getClient(), contacts), PartyResponse.of(job.getInspector(), contacts),
                images, payment ? PaymentResponse.from(job.getPayment()) : null, visits,
                ReviewResponse.from(job.getReview()), shareToken ? job.getShareToken() : null, job.getPostedAt(),
                job.getAcceptedAt(), job.getInitialCheckCompletedAt(), job.getFinalCheckCompletedAt(),
                job.getCancelledAt());
    }
}
