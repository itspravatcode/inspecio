import { CheckCircleOutlined, ClockCircleOutlined, StarOutlined, TeamOutlined, UserOutlined } from "@ant-design/icons";
import { Button, Card, Col, Flex, List, Progress, Row, Typography, theme } from "antd";
import { Link } from "react-router";
import { useAdminStats, useAdminUsers } from "../../api/hooks";
import type { JobStatus } from "../../api/types";
import { ErrorState, FullPageSpinner } from "../../components/Feedback";
import { PageHeader } from "../../components/PageHeader";
import { StatCard } from "../../components/StatCard";
import { StatusTag } from "../../components/Tags";
import { UserAvatar } from "../../components/UserAvatar";
import { formatMoney, fromNow } from "../../lib/format";

const ORDER: JobStatus[] = ["LISTED", "ACCEPTED", "INITIAL_CHECK_DONE", "COMPLETED", "CANCELLED"];

export default function AdminOverviewPage() {
  const { token } = theme.useToken();
  const stats = useAdminStats();
  const pending = useAdminUsers({ pending: true, page: 0, size: 5 });

  if (stats.isLoading) return <FullPageSpinner />;
  if (stats.error || !stats.data) return <ErrorState error={stats.error} onRetry={stats.refetch} />;
  const s = stats.data;
  const totalJobs = ORDER.reduce((sum, k) => sum + (s.jobsByStatus[k] ?? 0), 0);

  return (
    <>
      <PageHeader title="Platform overview" subtitle="Accounts, jobs and revenue at a glance." />
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <StatCard title="Clients" value={s.clients} icon={<UserOutlined />} color={token.colorInfo} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard title="Inspectors" value={s.inspectors} icon={<TeamOutlined />} color={token.colorPrimary} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard title="Revenue collected" value={formatMoney(s.revenue)} icon={<span style={{ fontWeight: 700 }}>₹</span>} color={token.colorSuccess} />
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <StatCard
            title={`Avg. rating (${s.reviewCount} reviews)`}
            value={s.averageRating != null ? s.averageRating.toFixed(1) : "–"}
            icon={<StarOutlined />}
            color={token.colorWarning}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="Jobs by status" extra={<Link to="/app/admin/jobs">All jobs</Link>} style={{ height: "100%" }}>
            {ORDER.map((status) => {
              const n = s.jobsByStatus[status] ?? 0;
              return (
                <Flex key={status} align="center" gap={12} style={{ marginBottom: 12 }}>
                  <div style={{ width: 160 }}><StatusTag status={status} /></div>
                  <Progress percent={totalJobs ? Math.round((n / totalJobs) * 100) : 0} showInfo={false} style={{ flex: 1, margin: 0 }} />
                  <Typography.Text strong style={{ width: 32, textAlign: "right" }}>{n}</Typography.Text>
                </Flex>
              );
            })}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title={
              <Flex align="center" gap={8}>
                <ClockCircleOutlined />
                Inspectors awaiting approval
                {s.pendingInspectors > 0 && <Typography.Text type="warning">({s.pendingInspectors})</Typography.Text>}
              </Flex>
            }
            extra={<Link to="/app/admin/users?pending=1">Review all</Link>}
            style={{ height: "100%" }}
          >
            {pending.data?.items.length ? (
              <List
                dataSource={pending.data.items}
                renderItem={(u) => (
                  <List.Item extra={<Typography.Text type="secondary" style={{ fontSize: 12 }}>{fromNow(u.createdAt)}</Typography.Text>}>
                    <List.Item.Meta
                      avatar={<UserAvatar name={u.fullName} photoUrl={u.photoUrl} size={36} />}
                      title={u.fullName}
                      description={u.email}
                    />
                  </List.Item>
                )}
              />
            ) : (
              <Flex vertical align="center" gap={8} style={{ padding: 24 }}>
                <CheckCircleOutlined style={{ fontSize: 28, color: token.colorSuccess }} />
                <Typography.Text type="secondary">No inspectors waiting.</Typography.Text>
                <Link to="/app/admin/users"><Button size="small">Manage users</Button></Link>
              </Flex>
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
}
