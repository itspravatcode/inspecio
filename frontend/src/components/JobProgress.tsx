import { Steps } from "antd";
import type { Job } from "../api/types";
import { formatDate } from "../lib/format";

/** Visual lifecycle: posted -> accepted -> move-in -> move-out/report. */
export function JobProgress({ job, size = "default" }: { job: Job; size?: "default" | "small" }) {
  if (job.status === "CANCELLED") {
    return (
      <Steps
        size={size}
        current={1}
        status="error"
        items={[
          { title: "Posted", description: formatDate(job.postedAt) },
          { title: "Cancelled", description: formatDate(job.cancelledAt) },
        ]}
      />
    );
  }
  const current = { LISTED: 1, ACCEPTED: 2, INITIAL_CHECK_DONE: 3, COMPLETED: 4 }[job.status];
  return (
    <Steps
      size={size}
      current={current}
      responsive
      items={[
        { title: "Posted", description: formatDate(job.postedAt) },
        { title: "Accepted", description: job.acceptedAt ? formatDate(job.acceptedAt) : "Waiting" },
        { title: "Move-in check", description: job.initialCheckCompletedAt ? formatDate(job.initialCheckCompletedAt) : undefined },
        { title: "Move-out & report", description: job.finalCheckCompletedAt ? formatDate(job.finalCheckCompletedAt) : undefined },
      ]}
    />
  );
}
