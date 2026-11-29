import type { CheckType, Condition, JobStatus, Outcome, PaymentMethod, Role } from "../api/types";

export const statusMeta: Record<JobStatus, { label: string; color: string; hint: Record<Role, string> }> = {
  LISTED: {
    label: "Awaiting inspector",
    color: "blue",
    hint: { CLIENT: "Your job is visible to inspectors.", INSPECTOR: "Open for any inspector to accept." },
  },
  ACCEPTED: {
    label: "Inspector assigned",
    color: "cyan",
    hint: { CLIENT: "The inspector will perform the move-in check.", INSPECTOR: "Perform the move-in check." },
  },
  INITIAL_CHECK_DONE: {
    label: "Move-in check done",
    color: "geekblue",
    hint: {
      CLIENT: "The move-in report is ready. The move-out check comes at the end of the tenancy.",
      INSPECTOR: "Perform the move-out check when the tenancy ends.",
    },
  },
  COMPLETED: {
    label: "Completed",
    color: "green",
    hint: { CLIENT: "Your comparison report is ready.", INSPECTOR: "Both checks are submitted." },
  },
  CANCELLED: {
    label: "Cancelled",
    color: "default",
    hint: { CLIENT: "This job was cancelled and refunded.", INSPECTOR: "This job was cancelled." },
  },
};

export const ACTIVE_STATUSES: JobStatus[] = ["LISTED", "ACCEPTED", "INITIAL_CHECK_DONE"];

export const conditionMeta: Record<Condition, { label: string; color: string }> = {
  GOOD: { label: "Good", color: "green" },
  FAIR: { label: "Fair", color: "gold" },
  POOR: { label: "Poor", color: "red" },
};

export const outcomeMeta: Record<Outcome, { label: string; color: string }> = {
  IMPROVED: { label: "Improved", color: "green" },
  UNCHANGED: { label: "Unchanged", color: "default" },
  DETERIORATED: { label: "Deteriorated", color: "volcano" },
  NEW_FINDING: { label: "New finding", color: "orange" },
};

export const paymentMethodLabel: Record<PaymentMethod, string> = {
  UPI: "UPI",
  CARD: "Credit / debit card",
  NET_BANKING: "Net banking",
};

export const checkLabel: Record<CheckType, { title: string; short: string }> = {
  INITIAL: { title: "Move-in check", short: "Move-in" },
  FINAL: { title: "Move-out check", short: "Move-out" },
};

/** URL segment <-> API check type. */
export const checkFromSlug = (slug: string | undefined): CheckType | null =>
  slug === "initial" ? "INITIAL" : slug === "final" ? "FINAL" : null;

export const slugFromCheck = (type: CheckType) => (type === "INITIAL" ? "initial" : "final");
