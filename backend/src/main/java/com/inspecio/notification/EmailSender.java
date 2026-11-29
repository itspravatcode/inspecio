package com.inspecio.notification;

/** Port for outgoing email. Selected in {@link MailConfig}: SMTP when configured, otherwise the log. */
public interface EmailSender {

    void send(EmailMessage message);
}
