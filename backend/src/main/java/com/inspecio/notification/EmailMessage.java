package com.inspecio.notification;

/** A plain-text email. Published as an application event and delivered after the transaction commits. */
public record EmailMessage(String to, String subject, String body) {
}
