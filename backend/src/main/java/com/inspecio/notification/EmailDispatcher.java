package com.inspecio.notification;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

/**
 * Delivers emails only once the surrounding transaction has committed, so a rolled-back
 * request never emails anyone, and off the request thread so SMTP latency never slows the API.
 */
@Component
public class EmailDispatcher {

    private static final Logger log = LoggerFactory.getLogger(EmailDispatcher.class);

    private final EmailSender sender;

    public EmailDispatcher(EmailSender sender) {
        this.sender = sender;
    }

    @Async
    @TransactionalEventListener(fallbackExecution = true)
    public void on(EmailMessage message) {
        try {
            sender.send(message);
        } catch (RuntimeException e) {
            log.error("Failed to send email '{}' to {}", message.subject(), message.to(), e);
        }
    }
}
