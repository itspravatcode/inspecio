import { StarFilled } from "@ant-design/icons";
import { Rate, Space, Typography } from "antd";

/** Compact "★ 4.5 (12)" display; renders "No reviews yet" when there are none. */
export function RatingSummary({ rating, count, size = 13 }: { rating: number | null; count: number; size?: number }) {
  if (rating == null || count === 0) {
    return <Typography.Text type="secondary" style={{ fontSize: size }}>No reviews yet</Typography.Text>;
  }
  return (
    <Space size={4} style={{ fontSize: size }}>
      <StarFilled style={{ color: "#fadb14" }} />
      <Typography.Text strong style={{ fontSize: size }}>{rating.toFixed(1)}</Typography.Text>
      <Typography.Text type="secondary" style={{ fontSize: size }}>
        ({count} review{count === 1 ? "" : "s"})
      </Typography.Text>
    </Space>
  );
}

export function Stars({ value }: { value: number }) {
  return <Rate disabled value={value} style={{ fontSize: 14 }} />;
}
