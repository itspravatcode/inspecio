import { PlusOutlined } from "@ant-design/icons";
import { Button, Col, Input, Row, Segmented } from "antd";
import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useMyJobs } from "../../api/hooks";
import type { Job } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { EmptyState, ErrorState, FullPageSpinner } from "../../components/Feedback";
import { JobCard } from "../../components/JobCard";
import { PageHeader } from "../../components/PageHeader";
import { ACTIVE_STATUSES } from "../../lib/labels";

type Filter = "active" | "completed" | "cancelled" | "all";

const filters: Record<Filter, (j: Job) => boolean> = {
  active: (j) => ACTIVE_STATUSES.includes(j.status),
  completed: (j) => j.status === "COMPLETED",
  cancelled: (j) => j.status === "CANCELLED",
  all: () => true,
};

export default function MyJobsPage() {
  const { user } = useAuth();
  const isClient = user!.role === "CLIENT";
  const jobs = useMyJobs();
  const [filter, setFilter] = useState<Filter>("active");
  const [query, setQuery] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (jobs.data ?? [])
      .filter(filters[filter])
      .filter((j) => !q || j.address.toLowerCase().includes(q) || j.packageName.toLowerCase().includes(q));
  }, [jobs.data, filter, query]);

  const counts = (f: Filter) => (jobs.data ?? []).filter(filters[f]).length;

  return (
    <>
      <PageHeader
        title={isClient ? "My inspections" : "My assignments"}
        subtitle={isClient ? "Every inspection you've booked." : "Jobs you've accepted."}
        extra={
          isClient && (
            <Link to="/app/jobs/new">
              <Button type="primary" icon={<PlusOutlined />}>New inspection</Button>
            </Link>
          )
        }
      />
      <Row gutter={[12, 12]} style={{ marginBottom: 20 }} justify="space-between">
        <Col>
          <Segmented<Filter>
            value={filter}
            onChange={setFilter}
            options={[
              { value: "active", label: `Active (${counts("active")})` },
              { value: "completed", label: `Completed (${counts("completed")})` },
              ...(isClient ? [{ value: "cancelled" as const, label: `Cancelled (${counts("cancelled")})` }] : []),
              { value: "all", label: `All (${counts("all")})` },
            ]}
          />
        </Col>
        <Col xs={24} sm={10} md={8}>
          <Input.Search allowClear placeholder="Search by address or package" onChange={(e) => setQuery(e.target.value)} />
        </Col>
      </Row>

      {jobs.isLoading ? (
        <FullPageSpinner />
      ) : jobs.error ? (
        <ErrorState error={jobs.error} onRetry={jobs.refetch} />
      ) : visible.length === 0 ? (
        <EmptyState
          title="Nothing here"
          description={query ? "No jobs match your search." : "No jobs in this category yet."}
          action={
            isClient ? (
              <Link to="/app/jobs/new"><Button type="primary">Book an inspection</Button></Link>
            ) : (
              <Link to="/app/jobs/available"><Button type="primary">Open job board</Button></Link>
            )
          }
        />
      ) : (
        <Row gutter={[16, 16]}>
          {visible.map((job) => (
            <Col xs={24} sm={12} xl={8} key={job.id}>
              <JobCard job={job} showClient={!isClient} />
            </Col>
          ))}
        </Row>
      )}
    </>
  );
}
