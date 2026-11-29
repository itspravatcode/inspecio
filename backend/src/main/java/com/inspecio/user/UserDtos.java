package com.inspecio.user;

import java.time.Instant;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Request and response payloads for authentication and profile endpoints. */
public final class UserDtos {

    private UserDtos() {
    }

    private static final String PHONE_PATTERN = "^[+0-9 ()-]{7,30}$";
    private static final String PASSWORD_MESSAGE = "must be between 8 and 72 characters";

    public record RegisterRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 8, max = 72, message = PASSWORD_MESSAGE) String password,
            @NotBlank @Pattern(regexp = PHONE_PATTERN, message = "is not a valid phone number") String phone,
            @NotBlank @Size(max = 500) String address,
            @NotNull Role role) {
    }

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {
    }

    /** The access token. The refresh token travels separately as an HttpOnly cookie. */
    public record AuthResponse(String token, Instant expiresAt, UserResponse user) {
    }

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Pattern(regexp = PHONE_PATTERN, message = "is not a valid phone number") String phone,
            @NotBlank @Size(max = 500) String address) {
    }

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 72, message = PASSWORD_MESSAGE) String newPassword) {
    }

    public record TokenRequest(@NotBlank String token) {
    }

    public record ForgotPasswordRequest(@NotBlank @Email String email) {
    }

    public record ResetPasswordRequest(
            @NotBlank String token,
            @NotBlank @Size(min = 8, max = 72, message = PASSWORD_MESSAGE) String newPassword) {
    }

    public record UserResponse(Long id, String fullName, String email, String phone, String address, Role role,
            String employeeNo, String photoUrl, Instant createdAt, boolean emailVerified, boolean inspectorVerified,
            boolean active, Double rating, int reviewCount) {

        public static UserResponse from(User user) {
            return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getPhone(),
                    user.getAddress(), user.getRole(), user.getEmployeeNo(), user.getPhotoUrl(), user.getCreatedAt(),
                    user.isEmailVerified(), user.isInspectorVerified(), user.isActive(), user.averageRating(),
                    user.getRatingCount());
        }
    }
}
