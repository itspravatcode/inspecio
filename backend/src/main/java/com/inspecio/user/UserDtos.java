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

    public record RegisterRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Email @Size(max = 254) String email,
            @NotBlank @Size(min = 8, max = 72, message = "must be between 8 and 72 characters") String password,
            @NotBlank @Pattern(regexp = PHONE_PATTERN, message = "is not a valid phone number") String phone,
            @NotBlank @Size(max = 500) String address,
            @NotNull Role role) {
    }

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {
    }

    public record AuthResponse(String token, Instant expiresAt, UserResponse user) {
    }

    public record UpdateProfileRequest(
            @NotBlank @Size(max = 120) String fullName,
            @NotBlank @Pattern(regexp = PHONE_PATTERN, message = "is not a valid phone number") String phone,
            @NotBlank @Size(max = 500) String address) {
    }

    public record ChangePasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 72, message = "must be between 8 and 72 characters") String newPassword) {
    }

    public record UserResponse(Long id, String fullName, String email, String phone, String address, Role role,
            String employeeNo, String photoUrl, Instant createdAt) {

        public static UserResponse from(User user) {
            return new UserResponse(user.getId(), user.getFullName(), user.getEmail(), user.getPhone(),
                    user.getAddress(), user.getRole(), user.getEmployeeNo(), user.getPhotoUrl(), user.getCreatedAt());
        }
    }
}
