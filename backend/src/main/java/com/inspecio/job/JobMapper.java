package com.inspecio.job;

import java.util.List;

import com.inspecio.job.JobDtos.ImageResponse;
import com.inspecio.job.JobDtos.JobResponse;
import com.inspecio.job.JobDtos.PartyResponse;
import com.inspecio.job.JobDtos.PaymentResponse;
import com.inspecio.user.User;
import org.springframework.stereotype.Component;

@Component
public class JobMapper {

    public JobResponse toResponse(Job job, User viewer) {
        boolean contacts = JobAccess.canSeeContacts(viewer, job);
        List<ImageResponse> images = job.getImages().stream()
                .map(image -> new ImageResponse(image.getId(), image.getUrl()))
                .toList();
        return new JobResponse(job.getId(), job.getPackageType(), job.getPackageType().displayName(),
                job.getStatus(), job.getAddress(), job.getGpsLink(), job.getNotes(), List.copyOf(job.getPlaces()),
                job.getPrice(), PartyResponse.of(job.getClient(), contacts), PartyResponse.of(job.getInspector(), true),
                images, job.isOwnedBy(viewer) ? PaymentResponse.from(job.getPayment()) : null, job.getPostedAt(),
                job.getAcceptedAt(), job.getInitialCheckCompletedAt(), job.getFinalCheckCompletedAt(),
                job.getCancelledAt());
    }
}
