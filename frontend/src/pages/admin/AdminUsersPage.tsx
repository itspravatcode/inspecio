import { App, Button, Card, Flex, Input, Popconfirm, Segmented, Space, Table, Tag, Typography, type TableColumnsType } from "antd";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useAdminUserAction, useAdminUsers } from "../../api/hooks";
import { errorMessage } from "../../api/http";
import type { Role, User } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { ErrorState } from "../../components/Feedback";
import { PageHeader } from "../../components/PageHeader";
import { RatingSummary } from "../../components/Rating";
import { UserAvatar } from "../../components/UserAvatar";
import { formatDate } from "../../lib/format";
import { roleLabel } from "../../lib/labels";

type Filter = "ALL" | Role | "PENDING";
const PAGE_SIZE = 10;

export default function AdminUsersPage() {
  const [params] = useSearchParams();
  const { user: me } = useAuth();
  const { message } = App.useApp();
  const [filter, setFilter] = useState<Filter>(params.get("pending") ? "PENDING" : "ALL");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(0);
  const action = useAdminUserAction();

  const users = useAdminUsers({
    role: filter === "ALL" || filter === "PENDING" ? undefined : filter,
    pending: filter === "PENDING" || undefined,
    q: q || undefined,
    page,
    size: PAGE_SIZE,
  });

  const run = (id: number, kind: Parameters<typeof action.mutate>[0]["action"], done: string) =>
    action.mutate({ id, action: kind }, { onSuccess: () => message.success(done), onError: (e) => message.error(errorMessage(e)) });

  const columns: TableColumnsType<User> = [
    {
      title: "User",
      key: "user",
      render: (_, u) => (
        <Flex gap={10} align="center">
          <UserAvatar name={u.fullName} photoUrl={u.photoUrl} size={36} />
          <div style={{ minWidth: 0 }}>
            <Typography.Text strong>{u.fullName}</Typography.Text>
            <div style={{ fontSize: 12 }}><Typography.Text type="secondary">{u.email}</Typography.Text></div>
          </div>
        </Flex>
      ),
    },
    { title: "Role", dataIndex: "role", width: 110, render: (r: Role) => <Tag>{roleLabel[r]}</Tag> },
    {
      title: "Status",
      key: "status",
      width: 220,
      render: (_, u) => (
        <Space size={4} wrap>
          {!u.active && <Tag color="red">Deactivated</Tag>}
          {u.active && <Tag color="green">Active</Tag>}
          {!u.emailVerified && <Tag color="gold">Email unconfirmed</Tag>}
          {u.role === "INSPECTOR" && (u.inspectorVerified ? <Tag color="cyan">Approved</Tag> : <Tag color="orange">Awaiting approval</Tag>)}
        </Space>
      ),
    },
    {
      title: "Rating",
      key: "rating",
      width: 150,
      render: (_, u) => (u.role === "INSPECTOR" ? <RatingSummary rating={u.rating} count={u.reviewCount} size={12} /> : "—"),
    },
    { title: "Joined", dataIndex: "createdAt", width: 120, render: (d: string) => formatDate(d) },
    {
      title: "",
      key: "actions",
      width: 230,
      render: (_, u) =>
        u.id === me!.id || u.role === "ADMIN" ? null : (
          <Space wrap>
            {u.role === "INSPECTOR" &&
              (u.inspectorVerified ? (
                <Popconfirm title="Revoke approval?" description="They will lose access to the job board." onConfirm={() => run(u.id, "revokeApproval", "Approval revoked")}>
                  <Button size="small">Revoke</Button>
                </Popconfirm>
              ) : (
                <Button size="small" type="primary" onClick={() => run(u.id, "approve", `${u.fullName} approved`)}>Approve</Button>
              ))}
            {u.active ? (
              <Popconfirm
                title={`Deactivate ${u.fullName}?`}
                description="They are signed out immediately and cannot log in."
                okText="Deactivate"
                okButtonProps={{ danger: true }}
                onConfirm={() => run(u.id, "deactivate", "Account deactivated")}
              >
                <Button size="small" danger>Deactivate</Button>
              </Popconfirm>
            ) : (
              <Button size="small" onClick={() => run(u.id, "activate", "Account reactivated")}>Reactivate</Button>
            )}
          </Space>
        ),
    },
  ];

  return (
    <>
      <PageHeader title="Users" subtitle="Approve inspectors and manage accounts." />
      <Flex justify="space-between" gap={12} wrap style={{ marginBottom: 16 }}>
        <Segmented<Filter>
          value={filter}
          onChange={(v) => {
            setFilter(v);
            setPage(0);
          }}
          options={[
            { value: "ALL", label: "All" },
            { value: "PENDING", label: "Awaiting approval" },
            { value: "CLIENT", label: "Clients" },
            { value: "INSPECTOR", label: "Inspectors" },
            { value: "ADMIN", label: "Admins" },
          ]}
        />
        <Input.Search
          allowClear
          placeholder="Search name or email"
          style={{ maxWidth: 320 }}
          onSearch={(v) => {
            setQ(v.trim());
            setPage(0);
          }}
        />
      </Flex>
      {users.error ? (
        <ErrorState error={users.error} onRetry={users.refetch} />
      ) : (
        <Card styles={{ body: { padding: 0 } }}>
          <Table
            rowKey="id"
            columns={columns}
            dataSource={users.data?.items}
            loading={users.isFetching}
            scroll={{ x: 960 }}
            pagination={{
              current: page + 1,
              pageSize: PAGE_SIZE,
              total: users.data?.totalItems,
              showSizeChanger: false,
              onChange: (p) => setPage(p - 1),
            }}
          />
        </Card>
      )}
    </>
  );
}
