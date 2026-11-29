package com.inspecio.user;

public enum TokenPurpose {
    EMAIL_VERIFICATION,
    PASSWORD_RESET,
    /** Long-lived session token, sent as an HttpOnly cookie. */
    REFRESH
}
