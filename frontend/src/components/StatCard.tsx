import { Card, Statistic } from "antd";
import type { ReactNode } from "react";

export function StatCard({ title, value, icon, color }: { title: string; value: number | string; icon: ReactNode; color: string }) {
  return (
    <Card>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 48,
            height: 48,
            borderRadius: 12,
            display: "grid",
            placeItems: "center",
            fontSize: 22,
            color,
            background: `color-mix(in srgb, ${color} 14%, transparent)`,
            flexShrink: 0,
          }}
        >
          {icon}
        </div>
        <Statistic title={title} value={value} />
      </div>
    </Card>
  );
}
