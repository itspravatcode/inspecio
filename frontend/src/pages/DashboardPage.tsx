import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileSearchOutlined,
  PlusOutlined,
  ToolOutlined,
} from "@ant-design/icons";
import { Alert, Button, Card, Col, List, Row, Typography, theme } from "antd";
import { Link } from "react-router";
import { useAvailableJobs, useMyJobs } from "../api/hooks";
import type { Job } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { EmptyState, ErrorState, FullPageSpinner } from "../components/Feedback";
import { JobCard } from "../components/JobCard";
import { PageHeader } from "../components/PageHeader";
import { StatCard } from "../components/StatCard";
import { StatusTag } from "../components/Tags";
import { formatMoney, fromNow } from "../lib/format";
import { statusMeta } from "../lib/labels";

/** What the current user should do next for a job, or null if nothing. */
function nextAction(job: Job, isClient: boolean): string | null {
  if (isClient) {
    if (job.status === "INITIAL_CHECK_DONE") return "Move-in report ready to view";
    if (job.status === "COMPLETED") return "Comparison report ready";
    return null;
  }
  if (job.status === "ACCEPTED") return "Perform the move-in check";
  if (job.status === "INITIAL_CHECK_DONE") return "Perform the move-out check";
  return null;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { token } = theme.useToken();
  const isClient = user!.role === "CLIENT";
  const jobs = useMyJobs();
  const available = useAvailableJobs(!isClient);

  if (jobs.isLoading) return <FullPageSpinner />;
  if (jobs.error) return <ErrorState error={jobs.error} onRetry={jobs.refetch} />;

  const list = jobs.data ?? [];
  const count = (...s: Job["status"][]) => list.filter((j) => s.includes(j.status)).length;
  const todo = list
    .map((job) => ({ job, action: nextAction(job, isClient) }))
    .filter((x): x is { job: Job; action: string } => x.action !== null);
  const firstName = user!.fullName.split(" ")[0];

  return (
    <>
      <PageHeader
        title={`Hello, ${firstName}`}
        subtitle={isClient ? "Here's where your inspections stand." : "Here's your workload at a glance."}
        extra={
          isClient ? (
            <Link to="/app/jobs/new">
              <Button type="primary" icon={<PlusOutlined />}>New inspection</Button>
            </Link>
          ) : (
            <Link to="/app/jobs/available">
              <Button type="primary" icon={<FileSearchOutlined />}>Browse job board</Button>
            </Link>
          )
        }
      />

      <Row gutter={[16, 16]}>
        {isClient ? (
          <>
            <Col xs={24} sm={12} lg={6}>
              <StatCard title="Awaiting inspector" value={count("LISTED")} icon={<ClockCircleOutlined />} color={token.colorInfo} />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <StatCard title="In progress" value={count("ACCEPTED", "INITIAL_CHECK_DONE")} icon={<ToolOutlined />} color={token.colorWarning} />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <StatCard title="Completed" value={count("COMPLETED")} icon={<CheckCircleOutlined />} color={token.colorSuccess} />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <StatCard
                title="Total spent"
                value={formatMoney(list.filter((j) => j.payment?.status === "PAID").reduce((s, j) => s + j.price, 0))}
                icon={<span style={{ fontWeight: 700 }}>₹</span>}
                color={token.colorPrimary}
              />
            </Col>
          </>
        ) : (
          <>
            <Col xs={24} sm={12} lg={6}>
              <StatCard title="Open on job board" value={available.data?.length ?? "–"} icon={<FileSearchOutlined />} color={token.colorInfo} />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <StatCard title="Move-in pending" value={count("ACCEPTED")} icon={<ClockCircleOutlined />} color={token.colorWarning} />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <StatCard title="Move-out pending" value={count("INITIAL_CHECK_DONE")} icon={<ToolOutlined />} color={token.colorPrimary} />
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <StatCard title="Completed" value={count("COMPLETED")} icon={<CheckCircleOutlined />} color={token.colorSuccess} />
            </Col>
          </>
        )}
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={10}>
          <Card title="Needs your attention" style={{ height: "100%" }}>
            {todo.length === 0 ? (
              <Alert type="success" showIcon message="You're all caught up." />
            ) : (
              <List
                dataSource={todo}
                renderItem={({ job, action }) => (
                  <List.Item
                    actions={[
                      <Link key="open" to={`/app/jobs/${job.id}`}>
                        Open
                      </Link>,
                    ]}
                  >
                    <List.Item.Meta
                      title={<Typography.Text ellipsis style={{ maxWidth: 260 }}>{job.address}</Typography.Text>}
                      description={action}
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          <Card title="Recent activity" extra={<Link to="/app/jobs">View all</Link>} style={{ height: "100%" }}>
            {list.length === 0 ? (
              <EmptyState
                title={isClient ? "No inspections yet" : "No assignments yet"}
                description={isClient ? "Book your first inspection in a couple of minutes." : "Accept a job from the board to get started."}
                action={
                  <Link to={isClient ? "/app/jobs/new" : "/app/jobs/available"}>
                    <Button type="primary">{isClient ? "Book an inspection" : "Open job board"}</Button>
                  </Link>
                }
              />
            ) : (
              <List
                dataSource={list.slice(0, 5)}
                renderItem={(job) => (
                  <List.Item extra={<StatusTag status={job.status} />}>
                    <List.Item.Meta
                      title={<Link to={`/app/jobs/${job.id}`}>{job.packageName} · {job.address}</Link>}
                      description={`${statusMeta[job.status].hint[user!.role]} Posted ${fromNow(job.postedAt)}.`}
                    />
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>

      {!isClient && (available.data?.length ?? 0) > 0 && (
        <>
          <Typography.Title level={4} style={{ marginTop: 32 }}>Newest on the job board</Typography.Title>
          <Row gutter={[16, 16]}>
            {available.data!.slice(-3).reverse().map((job) => (
              <Col xs={24} md={12} lg={8} key={job.id}>
                <JobCard job={job} showClient />
              </Col>
            ))}
          </Row>
        </>
      )}
    </>
  );
}
