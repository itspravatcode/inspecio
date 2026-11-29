import { Tag } from "antd";
import type { Condition, JobStatus, Outcome } from "../api/types";
import { conditionMeta, outcomeMeta, statusMeta } from "../lib/labels";

export const StatusTag = ({ status }: { status: JobStatus }) => (
  <Tag color={statusMeta[status].color} style={{ marginInlineEnd: 0 }}>
    {statusMeta[status].label}
  </Tag>
);

export const ConditionTag = ({ condition }: { condition: Condition }) => (
  <Tag color={conditionMeta[condition].color} style={{ marginInlineEnd: 0 }}>
    {conditionMeta[condition].label}
  </Tag>
);

export const OutcomeTag = ({ outcome, label }: { outcome: Outcome; label?: string }) => (
  <Tag color={outcomeMeta[outcome].color} style={{ marginInlineEnd: 0 }}>
    {label ?? outcomeMeta[outcome].label}
  </Tag>
);
