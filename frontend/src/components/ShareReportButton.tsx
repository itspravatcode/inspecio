import { LinkOutlined, ShareAltOutlined } from "@ant-design/icons";
import { Alert, App, Button, Input, Modal, Popconfirm, Space, Typography } from "antd";
import { useState } from "react";
import { useRevokeShare, useShareReport } from "../api/hooks";
import { errorMessage } from "../api/http";
import type { Job } from "../api/types";

const shareUrl = (token: string) => `${window.location.origin}/r/${token}`;

/** Client-only: create, copy and revoke a public read-only link to the report. */
export function ShareReportButton({ job }: { job: Job }) {
  const [open, setOpen] = useState(false);
  const share = useShareReport(job.id);
  const revoke = useRevokeShare(job.id);
  const { message } = App.useApp();
  const token = share.data?.token ?? job.shareToken;

  const create = () =>
    share.mutate(undefined, { onError: (e) => message.error(errorMessage(e)) });

  return (
    <>
      <Button icon={<ShareAltOutlined />} onClick={() => setOpen(true)}>Share</Button>
      <Modal open={open} title="Share this report" footer={null} onCancel={() => setOpen(false)}>
        <Typography.Paragraph type="secondary">
          Anyone with the link can view the report and download the PDF, without an account. It doesn't show your
          contact details or payment information.
        </Typography.Paragraph>
        {token ? (
          <>
            <Space.Compact style={{ width: "100%" }}>
              <Input readOnly value={shareUrl(token)} prefix={<LinkOutlined />} onFocus={(e) => e.target.select()} />
              <Button
                type="primary"
                onClick={() =>
                  navigator.clipboard
                    .writeText(shareUrl(token))
                    .then(() => message.success("Link copied"))
                    .catch(() => message.info("Select the link and copy it"))
                }
              >
                Copy
              </Button>
            </Space.Compact>
            <Popconfirm
              title="Stop sharing?"
              description="The current link will stop working immediately."
              okText="Stop sharing"
              okButtonProps={{ danger: true }}
              onConfirm={() =>
                revoke.mutate(undefined, {
                  onSuccess: () => {
                    share.reset();
                    message.success("Link disabled");
                  },
                  onError: (e) => message.error(errorMessage(e)),
                })
              }
            >
              <Button danger type="link" loading={revoke.isPending} style={{ paddingInline: 0, marginTop: 12 }}>
                Stop sharing
              </Button>
            </Popconfirm>
          </>
        ) : (
          <>
            <Alert type="info" showIcon message="This report isn't shared yet." style={{ marginBottom: 16 }} />
            <Button type="primary" icon={<LinkOutlined />} loading={share.isPending} onClick={create}>
              Create link
            </Button>
          </>
        )}
      </Modal>
    </>
  );
}
