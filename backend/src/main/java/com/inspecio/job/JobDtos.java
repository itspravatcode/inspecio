package com.inspecio.job;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import com.inspecio.payment.Payment;
import com.inspecio.payment.PaymentMethod;
import com.inspecio.payment.PaymentStatus;
import com.inspecio.user.User;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public final class JobDtos {

    private JobDtos() {
    }

    public record CreateJobRequest(
            @NotNull PackageType packageType,
            @NotBlank @Size(max = 500) String address,
            @Size(max = 1000) @Pattern(regexp = "^(https?://.*)?$", message = "must be an http(s) link") String gpsLink,
            @Size(max = 2000) String notes,
            @Size(max = PackageType.MAX_PLACES) List<@NotBlank @Size(max = 200) String> places,
            @NotNull PaymentMethod paymentMethod) {
    }

    public record PackageResponse(PackageType code, String name, String description, BigDecimal basePrice,
            BigDecimal pricePerPlace, boolean customPlaces, List<String> features) {

        public static PackageResponse from(PackageType type) {
            return new PackageResponse(type, type.displayName(), type.description(), type.basePrice(),
                    type.pricePerPlace(), type.customPlaces(), type.features());
        }
    }

    /** A party on a job. Contact details are only included when the viewer is entitled to them. */
    public record PartyResponse(Long id, String fullName, String email, String phone, String photoUrl, String employeeNo) {

        static PartyResponse of(User user, boolean includeContact) {
            if (user == null) {
                return null;
            }
            return new PartyResponse(user.getId(), user.getFullName(),
                    includeContact ? user.getEmail() : null,
                    includeContact ? user.getPhone() : null,
                    user.getPhotoUrl(), user.getEmployeeNo());
        }
    }

    public record ImageResponse(Long id, String url) {
    }

    public record PaymentResponse(BigDecimal amount, PaymentMethod method, PaymentStatus status, String reference,
            Instant paidAt) {

        static PaymentResponse from(Payment payment) {
            return payment == null ? null
                    : new PaymentResponse(payment.getAmount(), payment.getMethod(), payment.getStatus(),
                            payment.getReference(), payment.getPaidAt());
        }
    }

    public record JobResponse(Long id, PackageType packageType, String packageName, JobStatus status, String address,
            String gpsLink, String notes, List<String> places, BigDecimal price, PartyResponse client,
            PartyResponse inspector, List<ImageResponse> images, PaymentResponse payment, Instant postedAt,
            Instant acceptedAt, Instant initialCheckCompletedAt, Instant finalCheckCompletedAt, Instant cancelledAt) {
    }
}
