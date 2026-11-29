import { Card, Typography } from "antd";
import type { ReactNode } from "react";
import { PublicFooter, PublicHeader } from "../../layouts/PublicLayout";
import "./public.css";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="pub">
      <PublicHeader nav={false} />
      <main className="pub-auth">
        <div className="pub-auth-card">
          <h1 className="pub-auth-title">{title}</h1>
          {subtitle && (
            <Typography.Paragraph type="secondary" style={{ marginBottom: 24 }}>
              {subtitle}
            </Typography.Paragraph>
          )}
          <Card styles={{ body: { padding: 28 } }}>{children}</Card>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
