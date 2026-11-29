package com.inspecio.user;

import java.util.Locale;

import com.inspecio.common.ApiException;
import com.inspecio.config.AppProperties;
import com.inspecio.notification.NotificationService;
import com.inspecio.security.TokenService;
import com.inspecio.user.UserDtos.AuthResponse;
import com.inspecio.user.UserDtos.LoginRequest;
import com.inspecio.user.UserDtos.RegisterRequest;
import com.inspecio.user.UserDtos.ResetPasswordRequest;
import com.inspecio.user.UserDtos.UserResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;
    private final UserTokenService userTokens;
    private final NotificationService notifications;
    private final AppProperties properties;

    public AuthService(UserRepository users, PasswordEncoder passwordEncoder, TokenService tokenService,
            UserTokenService userTokens, NotificationService notifications, AppProperties properties) {
        this.users = users;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
        this.userTokens = userTokens;
        this.notifications = notifications;
        this.properties = properties;
    }

    /** An authenticated session: the access token response plus the raw refresh token for the cookie. */
    public record Session(AuthResponse response, String refreshToken) {
    }

    @Transactional
    public Session register(RegisterRequest request) {
        if (request.role() == Role.ADMIN) {
            throw ApiException.badRequest("This role cannot be chosen at registration");
        }
        String email = normalize(request.email());
        if (users.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with this email already exists");
        }
        User user = new User(request.fullName().trim(), email, passwordEncoder.encode(request.password()),
                request.phone().trim(), request.address().trim(), request.role());
        users.save(user);
        if (user.isInspector()) {
            user.setEmployeeNo("INS-%05d".formatted(user.getId()));
        }
        sendVerificationEmail(user);
        return startSession(user);
    }

    @Transactional
    public Session login(LoginRequest request) {
        User user = users.findByEmailIgnoreCase(normalize(request.email()))
                .filter(u -> passwordEncoder.matches(request.password(), u.getPasswordHash()))
                .orElseThrow(() -> ApiException.unauthorized("Invalid email or password"));
        if (!user.isActive()) {
            throw ApiException.forbidden("This account has been deactivated. Contact support for help.");
        }
        return startSession(user);
    }

    /** Exchanges a valid refresh token for a new access token. */
    @Transactional(readOnly = true)
    public AuthResponse refresh(String refreshToken) {
        User user = userTokens.find(refreshToken, TokenPurpose.REFRESH)
                .map(UserToken::getUser)
                .filter(User::isActive)
                .orElseThrow(() -> ApiException.unauthorized("Your session has expired. Please log in again."));
        return accessToken(user);
    }

    @Transactional
    public void logout(String refreshToken) {
        userTokens.revoke(refreshToken, TokenPurpose.REFRESH);
    }

    @Transactional
    public UserResponse verifyEmail(String token) {
        User user = userTokens.consume(token, TokenPurpose.EMAIL_VERIFICATION)
                .orElseThrow(() -> ApiException.badRequest("This verification link is invalid or has expired"));
        user.setEmailVerified(true);
        users.save(user);
        return UserResponse.from(user);
    }

    @Transactional
    public void resendVerification(Long userId) {
        User user = users.findById(userId).orElseThrow(() -> ApiException.notFound("User"));
        if (user.isEmailVerified()) {
            throw ApiException.conflict("Your email is already verified");
        }
        userTokens.revokeAll(user, TokenPurpose.EMAIL_VERIFICATION);
        sendVerificationEmail(user);
    }

    /** Always succeeds so the endpoint cannot be used to discover which emails have accounts. */
    @Transactional
    public void forgotPassword(String email) {
        users.findByEmailIgnoreCase(normalize(email)).filter(User::isActive).ifPresent(user -> {
            userTokens.revokeAll(user, TokenPurpose.PASSWORD_RESET);
            String token = userTokens.issue(user, TokenPurpose.PASSWORD_RESET, properties.auth().passwordResetTtl());
            notifications.email(user, "Reset your Inspecio password", """
                    Hi %s,

                    We received a request to reset your password. Use this link within the next hour:

                    %s

                    If you didn't ask for this, you can ignore this email; your password won't change.
                    """.formatted(user.getFullName(), properties.link("/reset-password?token=" + token)));
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userTokens.consume(request.token(), TokenPurpose.PASSWORD_RESET)
                .orElseThrow(() -> ApiException.badRequest("This reset link is invalid or has expired"));
        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        // Following the link also proves ownership of the address.
        user.setEmailVerified(true);
        users.save(user);
        // Sign out everywhere: whoever knew the old password may hold a session.
        userTokens.revokeAll(user, TokenPurpose.REFRESH);
    }

    private Session startSession(User user) {
        String refresh = userTokens.issue(user, TokenPurpose.REFRESH, properties.auth().refreshTtl());
        return new Session(accessToken(user), refresh);
    }

    private AuthResponse accessToken(User user) {
        TokenService.IssuedToken token = tokenService.issue(user);
        return new AuthResponse(token.value(), token.expiresAt(), UserResponse.from(user));
    }

    private void sendVerificationEmail(User user) {
        String token = userTokens.issue(user, TokenPurpose.EMAIL_VERIFICATION, properties.auth().emailVerificationTtl());
        notifications.email(user, "Confirm your email for Inspecio", """
                Hi %s,

                Welcome to Inspecio! Please confirm your email address:

                %s

                The link is valid for 48 hours.
                """.formatted(user.getFullName(), properties.link("/verify-email?token=" + token)));
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
