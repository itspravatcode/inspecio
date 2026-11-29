import { Card, Segmented, Table, Typography, type TableColumnsType } from "antd";
import { useState } from "react";
import { Link } from "react-router";
import { useAdminJobs } from "../../api/hooks";
import type { Job, JobStatus } from "../../api/types";
import { ErrorState } from "../../components/Feedback";
import { PageHeader } from "../../components/PageHeader";
import { StatusTag } from "../../components/Tags";
import { formatDate, formatMoney } from "../../lib/format";
import { paymentMethodLabel, statusMeta } from "../../lib/labels";

const PAGE_SIZE = 15;

export default function AdminJobsPage() {
  const [status, setStatus] = useState<JobStatus | "ALL">("ALL");
  const [page, setPage] = useState(0);
  const jobs = useAdminJobs(status === "ALL" ? undefined : status, page, PAGE_SIZE);

  const columns: TableColumnsType<Job> = [
    { title: "#", dataIndex: "id", width: 64, render: (id) => <Link to={`/app/jobs/${id}`}>#{id}</Link> },
    {
      title: "Property",
      key: "property",
      render: (_, j) => (
        <div>
          <Link to={`/app/jobs/${j.id}`}><Typography.Text strong className="clamp-2">{j.address}</Typography.Text></Link>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>{j.packageName}</Typography.Text>
        </div>
      ),
    },
    { title: "Client", key: "client", render: (_, j) => j.client.fullName },
    { title: "Inspector", key: "inspector", render: (_, j) => j.inspector?.fullName ?? <Typography.Text type="secondary">—</Typography.Text> },
    { title: "Status", dataIndex: "status", width: 170, render: (s: JobStatus) => <StatusTag status={s} /> },
    {
      title: "Payment",
      key: "payment",
      width: 150,
      render: (_, j) =>
        j.payment ? (
          <div>
            {formatMoney(j.payment.amount)}
            <div style={{ fontSize: 12 }}>
              <Typography.Text type="secondary">
                {paymentMethodLabel[j.payment.method]} · {j.payment.status === "PAID" ? "Paid" : "Refunded"}
              </Typography.Text>
            </div>
          </div>
        ) : "—",
    },
    { title: "Posted", dataIndex: "postedAt", width: 120, render: (d: string) => formatDate(d) },
  ];

  return (
    <>
      <PageHeader title="All jobs" subtitle="Every inspection on the platform, newest first." />
      <Segmented
        style={{ marginBottom: 16 }}
        value={status}
        onChange={(v) => {
          setStatus(v as JobStatus | "ALL");
          setPage(0);
        }}
        options={[
          { value: "ALL", label: "All" },
          ...(Object.keys(statusMeta) as JobStatus[]).map((s) => ({ value: s, label: statusMeta[s].label })),
        ]}
      />
      {jobs.error ? (
        <ErrorState error={jobs.error} onRetry={jobs.refetch} />
      ) : (
        <Card styles={{ body: { padding: 0 } }}>
          <Table
            rowKey="id"
            columns={columns}
            dataSource={jobs.data?.items}
            loading={jobs.isFetching}
            scroll={{ x: 960 }}
            pagination={{
              current: page + 1,
              pageSize: PAGE_SIZE,
              total: jobs.data?.totalItems,
              showSizeChanger: false,
              onChange: (p) => setPage(p - 1),
            }}
          />
        </Card>
      )}
    </>
  );
}
