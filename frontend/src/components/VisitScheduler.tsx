import { CalendarOutlined, CheckOutlined, EditOutlined } from "@ant-design/icons";
import { App, Button, Card, DatePicker, Flex, Form, Input, Modal, Space, Tag, Typography } from "antd";
import dayjs, { type Dayjs } from "dayjs";
import { useState } from "react";
import { useConfirmVisit, useProposeVisit } from "../api/hooks";
import { errorMessage } from "../api/http";
import type { CheckType, Job } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { checkLabel, visitState } from "../lib/labels";

const visitTime = (iso: string) => dayjs(iso).format("ddd D MMM YYYY · h:mm A");

/** Whether a visit can still be (re)scheduled, mirroring the backend rules. */
function schedulable(job: Job, type: CheckType) {
  return type === "INITIAL"
    ? job.status === "LISTED" || job.status === "ACCEPTED"
    : job.status === "ACCEPTED" || job.status === "INITIAL_CHECK_DONE";
}

export function VisitScheduler({ job }: { job: Job }) {
  const { user } = useAuth();
  const { message } = App.useApp();
  const propose = useProposeVisit(job.id);
  const confirm = useConfirmVisit(job.id);
  const [editing, setEditing] = useState<CheckType | null>(null);
  const [form] = Form.useForm<{ at: Dayjs; note?: string }>();

  const isParty = job.client.id === user!.id || job.inspector?.id === user!.id;
  if (job.status === "CANCELLED") return null;

  const openEditor = (type: CheckType) => {
    const current = job.visits.find((v) => v.checkType === type);
    form.setFieldsValue({ at: current ? dayjs(current.scheduledAt) : undefined, note: undefined });
    setEditing(type);
  };

  const submit = async () => {
    const { at, note } = await form.validateFields();
    propose.mutate(
      { checkType: editing!, scheduledAt: at.toISOString(), note },
      {
        onSuccess: () => {
          message.success("Time proposed. We've let the other party know.");
          setEditing(null);
        },
        onError: (e) => message.error(errorMessage(e)),
      },
    );
  };

  const rows: CheckType[] = ["INITIAL", "FINAL"];
  const initial = job.visits.find((v) => v.checkType === "INITIAL");

  return (
    <Card title={<Space><CalendarOutlined />Visits</Space>} size="small">
      <Flex vertical gap={16}>
        {rows.map((type) => {
          const visit = job.visits.find((v) => v.checkType === type);
          const state = visitState(visit, user!.role);
          const canEdit = isParty && schedulable(job, type);
          const canConfirm = isParty && state.awaitingMe && job.inspector !== null;
          return (
            <div key={type}>
              <Flex justify="space-between" align="center" gap={8} wrap>
                <Typography.Text strong>{checkLabel[type].title.replace("check", "visit")}</Typography.Text>
                <Tag color={state.color} style={{ marginInlineEnd: 0 }}>{state.label}</Tag>
              </Flex>
              {visit ? (
                <div style={{ marginTop: 4 }}>
                  <Typography.Text>{visitTime(visit.scheduledAt)}</Typography.Text>
                  {visit.note && (
                    <Typography.Paragraph type="secondary" style={{ margin: "2px 0 0", fontSize: 13 }}>
                      “{visit.note}”
                    </Typography.Paragraph>
                  )}
                </div>
              ) : (
                <Typography.Text type="secondary" style={{ display: "block", marginTop: 4, fontSize: 13 }}>
                  {canEdit ? "Suggest a time that works for you." : "No time agreed yet."}
                </Typography.Text>
              )}
              {(canEdit || canConfirm) && (
                <Space style={{ marginTop: 8 }} wrap>
                  {canConfirm && (
                    <Button
                      size="small"
                      type="primary"
                      icon={<CheckOutlined />}
                      loading={confirm.isPending && confirm.variables === type}
                      onClick={() =>
                        confirm.mutate(type, {
                          onSuccess: () => message.success("Visit confirmed"),
                          onError: (e) => message.error(errorMessage(e)),
                        })
                      }
                    >
                      Confirm
                    </Button>
                  )}
                  {canEdit && (
                    <Button size="small" icon={<EditOutlined />} onClick={() => openEditor(type)}>
                      {visit ? "Suggest another time" : "Propose a time"}
                    </Button>
                  )}
                </Space>
              )}
              {visit?.status === "PROPOSED" && !job.inspector && type === "INITIAL" && (
                <Typography.Text type="secondary" style={{ display: "block", marginTop: 6, fontSize: 12 }}>
                  The inspector who accepts the job will confirm or suggest another time.
                </Typography.Text>
              )}
            </div>
          );
        })}
      </Flex>

      <Modal
        open={editing !== null}
        title={editing ? `${checkLabel[editing].title.replace("check", "visit")}: propose a time` : ""}
        okText="Send proposal"
        onOk={submit}
        onCancel={() => setEditing(null)}
        confirmLoading={propose.isPending}
        forceRender
      >
        <Form form={form} layout="vertical" requiredMark={false}>
          <Form.Item name="at" label="Date and time" rules={[{ required: true, message: "Choose a date and time" }]}>
            <DatePicker
              showTime={{ format: "h:mm A", minuteStep: 15, defaultOpenValue: dayjs().hour(10).minute(0).second(0) }}
              format="ddd D MMM YYYY, h:mm A"
              style={{ width: "100%" }}
              disabledDate={(d) =>
                d.isBefore(dayjs(), "day") ||
                (editing === "FINAL" && !!initial && d.isBefore(dayjs(initial.scheduledAt), "day"))
              }
            />
          </Form.Item>
          <Form.Item name="note" label="Note" rules={[{ max: 500 }]}>
            <Input.TextArea autoSize={{ minRows: 2, maxRows: 4 }} placeholder="Access instructions, who will be there…" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
}
