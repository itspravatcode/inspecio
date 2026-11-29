import { CheckOutlined, DeleteOutlined, PlusOutlined, WarningOutlined } from "@ant-design/icons";
import {
  Alert,
  App,
  Button,
  Card,
  Flex,
  Image,
  Popconfirm,
  Progress,
  Result,
  Space,
  Table,
  Typography,
  type TableColumnsType,
} from "antd";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useCompleteCheck, useDeleteItem, useItems, useJob } from "../../api/hooks";
import { errorMessage, fileUrl } from "../../api/http";
import type { InspectionItem } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { ErrorState, FullPageSpinner } from "../../components/Feedback";
import { ItemFormModal } from "../../components/ItemFormModal";
import { PageHeader } from "../../components/PageHeader";
import { ConditionTag } from "../../components/Tags";
import { formatDateTime } from "../../lib/format";
import { checkFromSlug, checkLabel } from "../../lib/labels";

const Photo = ({ url }: { url: string | null }) =>
  url ? (
    <Image src={fileUrl(url)} width={72} height={54} style={{ objectFit: "cover", borderRadius: 6 }} alt="" />
  ) : (
    <Typography.Text type="secondary">—</Typography.Text>
  );

export default function CheckPage() {
  const params = useParams();
  const jobId = Number(params.jobId);
  const checkType = checkFromSlug(params.checkType);
  const { user } = useAuth();
  const navigate = useNavigate();
  const { message } = App.useApp();
  const job = useJob(jobId);
  const items = useItems(jobId, checkType !== null);
  const remove = useDeleteItem(jobId);
  const complete = useCompleteCheck(jobId);
  const [modal, setModal] = useState<{ open: boolean; initialItem?: InspectionItem | null }>({ open: false });

  if (!checkType) return <Result status="404" title="Unknown check" />;
  if (job.isLoading || items.isLoading) return <FullPageSpinner />;
  if (job.error || !job.data) return <ErrorState error={job.error} onRetry={job.refetch} />;
  if (items.error) return <ErrorState error={items.error} onRetry={items.refetch} />;

  const j = job.data;
  const all = items.data ?? [];
  const isFinal = checkType === "FINAL";
  const submittedAt = isFinal ? j.finalCheckCompletedAt : j.initialCheckCompletedAt;
  const isAssigned = user!.role === "INSPECTOR" && j.inspector?.id === user!.id;
  const editable = isAssigned && j.status === (isFinal ? "INITIAL_CHECK_DONE" : "ACCEPTED");
  const label = checkLabel[checkType];

  if (!submittedAt && !isAssigned) {
    return (
      <Result
        status="info"
        title={`${label.title} not available yet`}
        subTitle="You'll be able to view it as soon as the inspector submits it."
        extra={<Link to={`/app/jobs/${jobId}`}><Button>Back to job</Button></Link>}
      />
    );
  }
  if (isFinal && !j.initialCheckCompletedAt) {
    return (
      <Result
        status="info"
        title="Submit the move-in check first"
        extra={<Link to={`/app/jobs/${jobId}/checks/initial`}><Button type="primary">Go to move-in check</Button></Link>}
      />
    );
  }

  const initialItems = all.filter((i) => i.checkType === "INITIAL");
  const finalItems = all.filter((i) => i.checkType === "FINAL");
  const finalByInitial = new Map(finalItems.filter((f) => f.initialItemId).map((f) => [f.initialItemId!, f]));
  const newFindings = finalItems.filter((f) => !f.initialItemId);
  const recorded = initialItems.filter((i) => finalByInitial.has(i.id)).length;
  const canSubmit = isFinal ? initialItems.length > 0 && recorded === initialItems.length : initialItems.length > 0;

  const deleteButton = (item: InspectionItem) =>
    editable && (
      <Popconfirm
        title="Delete this entry?"
        okButtonProps={{ danger: true }}
        okText="Delete"
        onConfirm={() => remove.mutate(item.id, { onError: (e) => message.error(errorMessage(e)) })}
      >
        <Button type="text" danger icon={<DeleteOutlined />} aria-label="Delete" />
      </Popconfirm>
    );

  const submit = () =>
    complete.mutate(checkType, {
      onSuccess: () => {
        message.success(`${label.title} submitted`);
        navigate(isFinal ? `/app/jobs/${jobId}/report` : `/app/jobs/${jobId}`);
      },
      onError: (e) => message.error(errorMessage(e)),
    });

  const itemColumns: TableColumnsType<InspectionItem> = [
    { title: "Photo", dataIndex: "photoUrl", width: 96, render: (url) => <Photo url={url} /> },
    { title: "Item", dataIndex: "itemName", render: (v) => <Typography.Text strong>{v}</Typography.Text> },
    { title: "Condition", dataIndex: "condition", width: 110, render: (c) => <ConditionTag condition={c} /> },
    { title: "Description", dataIndex: "description" },
    { title: "Remark", dataIndex: "remark", render: (r) => r ?? <Typography.Text type="secondary">—</Typography.Text> },
    ...(editable ? [{ key: "actions", width: 56, render: (_: unknown, item: InspectionItem) => deleteButton(item) }] : []),
  ];

  const finalColumns: TableColumnsType<InspectionItem> = [
    { title: "Item", dataIndex: "itemName", render: (v) => <Typography.Text strong>{v}</Typography.Text> },
    {
      title: "Move-in",
      key: "initial",
      render: (_, item) => (
        <Space direction="vertical" size={2}>
          <ConditionTag condition={item.condition} />
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>{item.description}</Typography.Text>
        </Space>
      ),
    },
    {
      title: "Move-out",
      key: "final",
      render: (_, item) => {
        const reading = finalByInitial.get(item.id);
        if (!reading) {
          return editable ? (
            <Button size="small" type="primary" ghost icon={<PlusOutlined />} onClick={() => setModal({ open: true, initialItem: item })}>
              Record reading
            </Button>
          ) : (
            <Typography.Text type="secondary">Not recorded</Typography.Text>
          );
        }
        return (
          <Flex gap={8} align="flex-start">
            <Photo url={reading.photoUrl} />
            <Space direction="vertical" size={2}>
              <ConditionTag condition={reading.condition} />
              <Typography.Text style={{ fontSize: 12 }}>{reading.description}</Typography.Text>
              {reading.remark && <Typography.Text type="secondary" style={{ fontSize: 12 }}>{reading.remark}</Typography.Text>}
            </Space>
            {deleteButton(reading)}
          </Flex>
        );
      },
    },
  ];

  return (
    <>
      <PageHeader
        backTo={`/app/jobs/${jobId}`}
        title={label.title}
        subtitle={`${j.address} · ${submittedAt ? `Submitted ${formatDateTime(submittedAt)}` : "In progress"}`}
        extra={
          editable && (
            <>
              {!isFinal && (
                <Button icon={<PlusOutlined />} onClick={() => setModal({ open: true, initialItem: null })}>Add item</Button>
              )}
              <Popconfirm
                title={`Submit the ${label.short.toLowerCase()} check?`}
                description="Entries can't be changed after submission. The client will be able to see them."
                okText="Submit"
                disabled={!canSubmit}
                onConfirm={submit}
              >
                <Button type="primary" icon={<CheckOutlined />} disabled={!canSubmit} loading={complete.isPending}>
                  Submit check
                </Button>
              </Popconfirm>
            </>
          )
        }
      />

      {editable && j.places.length > 0 && !isFinal && (
        <Alert
          showIcon
          type="info"
          style={{ marginBottom: 16 }}
          message="The client asked for these places to be covered"
          description={j.places.join(" · ")}
        />
      )}

      {!isFinal ? (
        <Card>
          <Table
            rowKey="id"
            columns={itemColumns}
            dataSource={initialItems}
            pagination={false}
            scroll={{ x: 720 }}
            locale={{ emptyText: editable ? "No items yet. Add the first one to start the check." : "No items recorded." }}
          />
        </Card>
      ) : (
        <>
          {editable && (
            <Card size="small" style={{ marginBottom: 16 }}>
              <Flex align="center" gap={16} wrap>
                <Typography.Text strong>Progress</Typography.Text>
                <Progress
                  percent={initialItems.length ? Math.round((recorded / initialItems.length) * 100) : 0}
                  style={{ flex: 1, minWidth: 200, margin: 0 }}
                />
                <Typography.Text type="secondary">{recorded} of {initialItems.length} items re-checked</Typography.Text>
              </Flex>
            </Card>
          )}
          <Card title="Move-in items" style={{ marginBottom: 16 }}>
            <Table rowKey="id" columns={finalColumns} dataSource={initialItems} pagination={false} scroll={{ x: 720 }} />
          </Card>
          <Card
            title={<Space><WarningOutlined />New findings</Space>}
            extra={
              editable && (
                <Button icon={<PlusOutlined />} onClick={() => setModal({ open: true, initialItem: null })}>Add new finding</Button>
              )
            }
          >
            <Table
              rowKey="id"
              columns={itemColumns}
              dataSource={newFindings}
              pagination={false}
              scroll={{ x: 720 }}
              locale={{ emptyText: "Nothing new found at move-out." }}
            />
          </Card>
        </>
      )}

      <ItemFormModal
        open={modal.open}
        onClose={() => setModal({ open: false })}
        jobId={jobId}
        checkType={checkType}
        initialItem={modal.initialItem}
      />
    </>
  );
}
