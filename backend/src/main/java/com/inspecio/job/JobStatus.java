package com.inspecio.job;

/**
 * Job lifecycle:
 * LISTED -> ACCEPTED -> INITIAL_CHECK_DONE -> COMPLETED, with LISTED -> CANCELLED as the only exit.
 */
public enum JobStatus {
    LISTED,
    ACCEPTED,
    INITIAL_CHECK_DONE,
    COMPLETED,
    CANCELLED
}
