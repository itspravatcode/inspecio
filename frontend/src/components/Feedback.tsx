import { Button, Empty, Result, Spin } from "antd";
import type { ReactNode } from "react";
import { errorMessage } from "../api/http";

export function FullPageSpinner() {
  return (
    <div style={{ minHeight: "60vh", display: "grid", placeItems: "center" }}>
      <Spin size="large" />
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <Result
      status="warning"
      title="We couldn't load this"
      subTitle={errorMessage(error)}
      extra={onRetry && <Button onClick={onRetry}>Try again</Button>}
    />
  );
}

export function EmptyState({ title, description, action }: { title: string; description?: string; action?: ReactNode }) {
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      style={{ padding: "48px 0" }}
      description={
        <div>
          <div style={{ fontWeight: 600, fontSize: 16 }}>{title}</div>
          {description && <div style={{ opacity: 0.7, marginTop: 4 }}>{description}</div>}
        </div>
      }
    >
      {action}
    </Empty>
  );
}
