import type { CheckType, Condition, JobStatus, Outcome, PaymentMethod, Role, Visit } from "../api/types";

export const statusMeta: Record<JobStatus, { label: string; color: string; hint: Record<Role, string> }> = {
  LISTED: {
    label: "Awaiting inspector",
    color: "blue",
    hint: {
      CLIENT: "Your job is visible to inspectors.",
      INSPECTOR: "Open for any inspector to accept.",
      ADMIN: "Waiting for an inspector to accept.",
    },
  },
  ACCEPTED: {
    label: "Inspector assigned",
    color: "cyan",
    hint: {
      CLIENT: "The inspector will perform the move-in check.",
      INSPECTOR: "Perform the move-in check.",
      ADMIN: "Move-in check pending.",
    },
  },
  INITIAL_CHECK_DONE: {
    label: "Move-in check done",
    color: "geekblue",
    hint: {
      CLIENT: "The move-in report is ready. The move-out check comes at the end of the tenancy.",
      INSPECTOR: "Perform the move-out check when the tenancy ends.",
      ADMIN: "Move-out check pending.",
    },
  },
  COMPLETED: {
    label: "Completed",
    color: "green",
    hint: {
      CLIENT: "Your comparison report is ready.",
      INSPECTOR: "Both checks are submitted.",
      ADMIN: "Both checks submitted; report available.",
    },
  },
  CANCELLED: {
    label: "Cancelled",
    color: "default",
    hint: {
      CLIENT: "This job was cancelled and refunded.",
      INSPECTOR: "This job was cancelled.",
      ADMIN: "Cancelled by the client and refunded.",
    },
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

export const roleLabel: Record<Role, string> = { CLIENT: "Client", INSPECTOR: "Inspector", ADMIN: "Admin" };

/** Describes a visit's state from the viewer's point of view. */
export function visitState(visit: Visit | undefined, viewerRole: Role) {
  if (!visit) return { label: "Not scheduled", color: "default", awaitingMe: false };
  if (visit.status === "CONFIRMED") return { label: "Confirmed", color: "green", awaitingMe: false };
  const mine = visit.proposedBy === viewerRole;
  return mine
    ? { label: "Awaiting confirmation", color: "gold", awaitingMe: false }
    : { label: `Proposed by ${roleLabel[visit.proposedBy].toLowerCase()}`, color: "orange", awaitingMe: true };
}
