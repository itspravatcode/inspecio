package com.inspecio.notification;

import java.time.Instant;
import java.util.List;

public final class NotificationDtos {

    private NotificationDtos() {
    }

    public record NotificationResponse(Long id, NotificationType type, String title, String message, Long jobId,
            boolean read, Instant createdAt) {

        static NotificationResponse from(Notification n) {
            return new NotificationResponse(n.getId(), n.getType(), n.getTitle(), n.getMessage(), n.getJobId(),
                    n.getReadAt() != null, n.getCreatedAt());
        }
    }

    public record NotificationPage(List<NotificationResponse> items, long unreadCount) {
    }

    public record UnreadCount(long unreadCount) {
    }
}
