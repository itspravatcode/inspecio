package com.inspecio.review;

import java.time.Instant;
import java.util.List;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.Size;

public final class ReviewDtos {

    private ReviewDtos() {
    }

    public record CreateReviewRequest(@Min(1) @Max(5) int rating, @Size(max = 2000) String comment) {
    }

    /** Shown publicly on an inspector's profile, so only the reviewer's first name is included. */
    public record PublicReview(int rating, String comment, String clientFirstName, Instant createdAt) {

        static PublicReview from(Review review) {
            return new PublicReview(review.getRating(), review.getComment(),
                    review.getClient().getFullName().split("\\s+")[0], review.getCreatedAt());
        }
    }

    public record InspectorProfile(Long id, String fullName, String photoUrl, String employeeNo, Instant memberSince,
            Double rating, int reviewCount, List<PublicReview> reviews) {
    }
}
