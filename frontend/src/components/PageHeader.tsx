import { ArrowLeftOutlined } from "@ant-design/icons";
import { Button, Flex, Typography } from "antd";
import type { ReactNode } from "react";
import { useNavigate } from "react-router";

interface Props {
  title: ReactNode;
  subtitle?: ReactNode;
  extra?: ReactNode;
  backTo?: string;
}

export function PageHeader({ title, subtitle, extra, backTo }: Props) {
  const navigate = useNavigate();
  return (
    <Flex justify="space-between" align="flex-start" gap={16} wrap style={{ marginBottom: 24 }}>
      <Flex gap={12} align="flex-start">
        {backTo && (
          <Button
            className="no-print"
            type="text"
            icon={<ArrowLeftOutlined />}
            aria-label="Back"
            onClick={() => navigate(backTo)}
            style={{ marginTop: 2 }}
          />
        )}
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>
            {title}
          </Typography.Title>
          {subtitle && (
            <Typography.Text type="secondary" style={{ display: "block", marginTop: 4 }}>
              {subtitle}
            </Typography.Text>
          )}
        </div>
      </Flex>
      {extra && (
        <Flex gap={8} wrap className="no-print">
          {extra}
        </Flex>
      )}
    </Flex>
  );
}
