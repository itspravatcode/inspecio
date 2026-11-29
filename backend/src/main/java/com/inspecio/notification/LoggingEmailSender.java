package com.inspecio.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** Development fallback: writes emails (including verification and reset links) to the log. */
public class LoggingEmailSender implements EmailSender {

    private static final Logger log = LoggerFactory.getLogger(LoggingEmailSender.class);

    @Override
    public void send(EmailMessage message) {
        log.info("""

                ---- email (not sent: no SMTP configured) ----
                To:      {}
                Subject: {}

                {}
                ----------------------------------------------""", message.to(), message.subject(), message.body());
    }
}
