package com.inspecio.security;

import org.springframework.security.oauth2.jwt.Jwt;

/** Helpers for reading the authenticated user out of a validated JWT. */
public final class CurrentUser {

    private CurrentUser() {
    }

    public static Long id(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }
}
