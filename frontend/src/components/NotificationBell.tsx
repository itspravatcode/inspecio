import { BellOutlined, CheckOutlined } from "@ant-design/icons";
import { useQueryClient } from "@tanstack/react-query";
import { Badge, Button, Empty, Flex, List, Popover, Spin, Typography, theme } from "antd";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  queryKeys,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadCount,
} from "../api/hooks";
import type { AppNotification } from "../api/types";
import { fromNow } from "../lib/format";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const unread = useUnreadCount();
  const list = useNotifications(open);
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const count = unread.data?.unreadCount ?? 0;

  // A new notification usually means a job changed: refresh job data when the count goes up.
  const [lastCount, setLastCount] = useState(count);
  useEffect(() => {
    if (count > lastCount) qc.invalidateQueries({ queryKey: ["jobs"] });
    setLastCount(count);
  }, [count, lastCount, qc]);

  const openItem = (n: AppNotification) => {
    if (!n.read) markRead.mutate(n.id, { onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.unread }) });
    setOpen(false);
    navigate(n.jobId ? `/app/jobs/${n.jobId}` : "/app");
  };

  const content = (
    <div style={{ width: 360, maxWidth: "80vw" }}>
      <Flex justify="space-between" align="center" style={{ padding: "4px 4px 8px" }}>
        <Typography.Text strong>Notifications</Typography.Text>
        <Button
          size="small"
          type="link"
          icon={<CheckOutlined />}
          disabled={count === 0}
          loading={markAll.isPending}
          onClick={() => markAll.mutate(undefined, { onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.unread }) })}
        >
          Mark all read
        </Button>
      </Flex>
      {list.isLoading ? (
        <Flex justify="center" style={{ padding: 24 }}><Spin /></Flex>
      ) : !list.data?.items.length ? (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="You're all caught up" />
      ) : (
        <List
          style={{ maxHeight: 420, overflowY: "auto" }}
          dataSource={list.data.items}
          renderItem={(n) => (
            <List.Item
              onClick={() => openItem(n)}
              style={{
                cursor: "pointer",
                padding: "10px 8px",
                borderRadius: 8,
                background: n.read ? undefined : token.colorPrimaryBg,
              }}
            >
              <List.Item.Meta
                title={
                  <Flex justify="space-between" gap={8}>
                    <span style={{ fontWeight: n.read ? 500 : 600 }}>{n.title}</span>
                    <Typography.Text type="secondary" style={{ fontSize: 12, whiteSpace: "nowrap" }}>
                      {fromNow(n.createdAt)}
                    </Typography.Text>
                  </Flex>
                }
                description={<span className="clamp-2" style={{ fontSize: 13 }}>{n.message}</span>}
              />
            </List.Item>
          )}
        />
      )}
    </div>
  );

  return (
    <Popover content={content} trigger="click" placement="bottomRight" open={open} onOpenChange={setOpen} arrow={false}>
      <Badge count={count} size="small" offset={[-4, 4]}>
        <Button type="text" shape="circle" aria-label={`Notifications${count ? `, ${count} unread` : ""}`} icon={<BellOutlined />} />
      </Badge>
    </Popover>
  );
}
