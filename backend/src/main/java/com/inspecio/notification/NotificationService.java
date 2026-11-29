package com.inspecio.notification;

import java.time.Instant;
import java.util.List;

import com.inspecio.common.ApiException;
import com.inspecio.config.AppProperties;
import com.inspecio.user.User;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Records in-app notifications and emails the same message to the recipient. */
@Service
public class NotificationService {

    private static final int PAGE_SIZE = 30;

    private final NotificationRepository notifications;
    private final ApplicationEventPublisher events;
    private final AppProperties properties;

    public NotificationService(NotificationRepository notifications, ApplicationEventPublisher events,
            AppProperties properties) {
        this.notifications = notifications;
        this.events = events;
        this.properties = properties;
    }

    @Transactional
    public void notify(User recipient, NotificationType type, String title, String message, Long jobId) {
        Notification n = new Notification();
        n.setUser(recipient);
        n.setType(type);
        n.setTitle(title);
        n.setMessage(message);
        n.setJobId(jobId);
        n.setCreatedAt(Instant.now());
        notifications.save(n);

        String link = properties.link(jobId != null ? "/app/jobs/" + jobId : "/app");
        email(recipient, title, "Hi " + firstName(recipient) + ",\n\n" + message + "\n\nOpen Inspecio: " + link
                + "\n\n— The Inspecio team");
    }

    /** Sends a transactional email that has no in-app counterpart (verification, password reset). */
    public void email(User recipient, String subject, String body) {
        events.publishEvent(new EmailMessage(recipient.getEmail(), subject, body));
    }

    @Transactional(readOnly = true)
    public NotificationDtos.NotificationPage list(Long userId) {
        List<NotificationDtos.NotificationResponse> items = notifications
                .findByUserIdOrderByCreatedAtDescIdDesc(userId, PageRequest.of(0, PAGE_SIZE)).stream()
                .map(NotificationDtos.NotificationResponse::from)
                .toList();
        return new NotificationDtos.NotificationPage(items, notifications.countByUserIdAndReadAtIsNull(userId));
    }

    @Transactional(readOnly = true)
    public long unreadCount(Long userId) {
        return notifications.countByUserIdAndReadAtIsNull(userId);
    }

    @Transactional
    public void markRead(Long userId, Long notificationId) {
        Notification n = notifications.findById(notificationId)
                .filter(x -> x.getUser().getId().equals(userId))
                .orElseThrow(() -> ApiException.notFound("Notification"));
        if (n.getReadAt() == null) {
            n.setReadAt(Instant.now());
        }
    }

    @Transactional
    public void markAllRead(Long userId) {
        notifications.markAllRead(userId, Instant.now());
    }

    private static String firstName(User user) {
        return user.getFullName().split("\\s+")[0];
    }
}
