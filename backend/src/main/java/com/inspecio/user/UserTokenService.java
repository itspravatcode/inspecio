package com.inspecio.user;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Issues random tokens, stores only their hash, and validates or consumes them. */
@Service
public class UserTokenService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserTokenRepository tokens;

    public UserTokenService(UserTokenRepository tokens) {
        this.tokens = tokens;
    }

    /** Returns the raw token. It is never stored and cannot be recovered later. */
    @Transactional
    public String issue(User user, TokenPurpose purpose, Duration ttl) {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);
        String raw = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        UserToken token = new UserToken();
        token.setUser(user);
        token.setPurpose(purpose);
        token.setTokenHash(hash(raw));
        token.setCreatedAt(Instant.now());
        token.setExpiresAt(token.getCreatedAt().plus(ttl));
        tokens.save(token);
        return raw;
    }

    /** Finds a valid token without consuming it (used for refresh tokens). */
    @Transactional(readOnly = true)
    public Optional<UserToken> find(String raw, TokenPurpose purpose) {
        if (raw == null || raw.isBlank()) {
            return Optional.empty();
        }
        return tokens.findByTokenHashAndPurpose(hash(raw), purpose).filter(t -> t.isUsable(Instant.now()));
    }

    /** Validates and marks a single-use token as used. */
    @Transactional
    public Optional<User> consume(String raw, TokenPurpose purpose) {
        return find(raw, purpose).map(token -> {
            token.setUsedAt(Instant.now());
            tokens.save(token);
            return token.getUser();
        });
    }

    @Transactional
    public void revoke(String raw, TokenPurpose purpose) {
        find(raw, purpose).ifPresent(token -> {
            token.setUsedAt(Instant.now());
            tokens.save(token);
        });
    }

    @Transactional
    public void revokeAll(User user, TokenPurpose purpose) {
        tokens.revokeAll(user.getId(), purpose, Instant.now());
    }

    static String hash(String raw) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(raw.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
