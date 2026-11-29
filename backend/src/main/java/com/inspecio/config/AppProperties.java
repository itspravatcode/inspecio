package com.inspecio.config;

import java.time.Duration;
import java.util.List;

import org.springframework.boot.context.properties.ConfigurationProperties;

/** Strongly typed view of the {@code app.*} configuration tree. */
@ConfigurationProperties(prefix = "app")
public record AppProperties(Jwt jwt, Auth auth, Storage storage, Cors cors, Seed seed, String frontendUrl, Mail mail) {

    public record Jwt(String secret, String issuer, Duration ttl) {
    }

    public record Auth(Duration refreshTtl, boolean cookieSecure, Duration emailVerificationTtl,
            Duration passwordResetTtl) {
    }

    public record Storage(String uploadDir, String publicBasePath) {
    }

    public record Cors(List<String> allowedOrigins) {
    }

    public record Seed(boolean enabled) {
    }

    public record Mail(String from) {
    }

    /** Absolute link into the web app, e.g. {@code link("/app/jobs/4")}. */
    public String link(String path) {
        return frontendUrl.replaceAll("/+$", "") + path;
    }
}
