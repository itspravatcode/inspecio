import { Card, Flex, Typography } from "antd";
import type { ReactNode } from "react";
import { Logo } from "../../components/Logo";
import { ThemeToggle } from "../../components/ThemeToggle";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="hero-gradient" style={{ minHeight: "100vh", padding: 24 }}>
      <Flex justify="space-between" align="center" className="page">
        <Logo />
        <ThemeToggle />
      </Flex>
      <Flex justify="center" style={{ paddingTop: "6vh" }}>
        <Card style={{ width: "100%", maxWidth: 460 }} styles={{ body: { padding: 32 } }}>
          <Typography.Title level={3} style={{ marginTop: 0, marginBottom: 4 }}>
            {title}
          </Typography.Title>
          <Typography.Paragraph type="secondary" style={{ marginBottom: 24 }}>
            {subtitle}
          </Typography.Paragraph>
          {children}
        </Card>
      </Flex>
    </div>
  );
}
