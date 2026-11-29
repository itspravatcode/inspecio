import { CalendarOutlined, EnvironmentOutlined, PictureOutlined } from "@ant-design/icons";
import { Card, Flex, Space, Tag, Typography, theme } from "antd";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { fileUrl } from "../api/http";
import type { Job } from "../api/types";
import { formatMoney, fromNow } from "../lib/format";
import { StatusTag } from "./Tags";

export function JobCard({ job, actions, showClient }: { job: Job; actions?: ReactNode; showClient?: boolean }) {
  const { token } = theme.useToken();
  const cover = job.images[0]?.url;
  return (
    <Card hoverable styles={{ body: { padding: 0 } }} style={{ overflow: "hidden", height: "100%" }}>
      <Link to={`/app/jobs/${job.id}`} style={{ color: "inherit", display: "block" }}>
        <div
          style={{
            height: 132,
            background: cover
              ? `center / cover no-repeat url("${fileUrl(cover)}")`
              : `linear-gradient(135deg, ${token.colorPrimaryBg}, ${token.colorFillSecondary})`,
            display: "grid",
            placeItems: "center",
          }}
        >
          {!cover && <PictureOutlined style={{ fontSize: 28, color: token.colorTextQuaternary }} />}
        </div>
        <div style={{ padding: 16 }}>
          <Flex justify="space-between" align="center" gap={8} style={{ marginBottom: 8 }}>
            <Tag bordered={false} color="processing" style={{ marginInlineEnd: 0 }}>
              {job.packageName}
            </Tag>
            <StatusTag status={job.status} />
          </Flex>
          <Typography.Text strong className="clamp-2" style={{ minHeight: 44 }}>
            <EnvironmentOutlined style={{ marginRight: 6, color: token.colorTextSecondary }} />
            {job.address}
          </Typography.Text>
          <Flex justify="space-between" align="center" style={{ marginTop: 12 }}>
            <Space size={4} style={{ color: token.colorTextSecondary, fontSize: 13 }}>
              <CalendarOutlined /> {fromNow(job.postedAt)}
              {showClient && <span>· {job.client.fullName}</span>}
            </Space>
            <Typography.Text strong>{formatMoney(job.price)}</Typography.Text>
          </Flex>
        </div>
      </Link>
      {actions && (
        <div style={{ padding: "0 16px 16px" }} onClick={(e) => e.stopPropagation()}>
          {actions}
        </div>
      )}
    </Card>
  );
}
