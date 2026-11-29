import { StarOutlined } from "@ant-design/icons";
import { App, Button, Card, Form, Input, Rate, Space, Typography } from "antd";
import { useReviewJob } from "../api/hooks";
import { errorMessage } from "../api/http";
import type { Job } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { formatDate } from "../lib/format";

const labels = ["Poor", "Below expectations", "Good", "Very good", "Excellent"];

/** Lets the client rate the inspector once the job is completed; shows the review afterwards. */
export function ReviewCard({ job }: { job: Job }) {
  const { user } = useAuth();
  const { message } = App.useApp();
  const review = useReviewJob(job.id);
  const [form] = Form.useForm<{ rating: number; comment?: string }>();
  const rating = Form.useWatch("rating", form);

  if (job.status !== "COMPLETED" || !job.inspector) return null;
  const isClient = job.client.id === user!.id;

  if (job.review) {
    return (
      <Card title={<Space><StarOutlined />{isClient ? "Your review" : "Client review"}</Space>} size="small">
        <Rate disabled value={job.review.rating} style={{ fontSize: 16 }} />
        {job.review.comment && (
          <Typography.Paragraph style={{ margin: "8px 0 0" }}>“{job.review.comment}”</Typography.Paragraph>
        )}
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>{formatDate(job.review.createdAt)}</Typography.Text>
      </Card>
    );
  }
  if (!isClient) return null;

  return (
    <Card title={<Space><StarOutlined />Rate {job.inspector.fullName.split(" ")[0]}</Space>} size="small">
      <Form
        form={form}
        layout="vertical"
        onFinish={(v) =>
          review.mutate(v, {
            onSuccess: () => message.success("Thanks for your review!"),
            onError: (e) => message.error(errorMessage(e)),
          })
        }
      >
        <Form.Item name="rating" rules={[{ required: true, message: "Choose a rating" }]} style={{ marginBottom: 4 }}>
          <Rate tooltips={labels} style={{ fontSize: 24 }} />
        </Form.Item>
        <Typography.Text type="secondary" style={{ fontSize: 12, display: "block", minHeight: 18, marginBottom: 8 }}>
          {rating ? labels[rating - 1] : "How was the inspection?"}
        </Typography.Text>
        <Form.Item name="comment" rules={[{ max: 2000 }]}>
          <Input.TextArea autoSize={{ minRows: 2, maxRows: 5 }} placeholder="What went well? Anything to improve? (optional)" />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={review.isPending}>Submit review</Button>
      </Form>
    </Card>
  );
}
