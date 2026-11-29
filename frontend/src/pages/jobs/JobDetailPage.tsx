import {
  CameraOutlined,
  EnvironmentOutlined,
  FileDoneOutlined,
  FormOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import {
  Alert,
  App,
  Button,
  Card,
  Col,
  Descriptions,
  Flex,
  Image,
  Popconfirm,
  Row,
  Space,
  Tag,
  Typography,
  Upload,
} from "antd";
import { Link, useNavigate, useParams } from "react-router";
import { useAcceptJob, useCancelJob, useJob, useUploadJobImages } from "../../api/hooks";
import { errorMessage, fileUrl } from "../../api/http";
import type { Job, Party } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { EmptyState, ErrorState, FullPageSpinner } from "../../components/Feedback";
import { JobProgress } from "../../components/JobProgress";
import { RatingSummary } from "../../components/Rating";
import { ReviewCard } from "../../components/ReviewCard";
import { VisitScheduler } from "../../components/VisitScheduler";
import { PageHeader } from "../../components/PageHeader";
import { StatusTag } from "../../components/Tags";
import { UserAvatar } from "../../components/UserAvatar";
import { formatDateTime, formatMoney } from "../../lib/format";
import { paymentMethodLabel, statusMeta } from "../../lib/labels";

function PartyCard({ title, party, empty }: { title: string; party: Party | null; empty: string }) {
  return (
    <Card title={title} size="small" style={{ height: "100%" }}>
      {party ? (
        <Flex gap={12} align="center">
          <UserAvatar name={party.fullName} photoUrl={party.photoUrl} size={48} />
          <div style={{ minWidth: 0 }}>
            {party.employeeNo ? (
              <Link to={`/app/inspectors/${party.id}`}><Typography.Text strong>{party.fullName}</Typography.Text></Link>
            ) : (
              <Typography.Text strong>{party.fullName}</Typography.Text>
            )}
            {party.employeeNo && <Tag style={{ marginLeft: 8 }}>{party.employeeNo}</Tag>}
            {party.employeeNo && (
              <div><RatingSummary rating={party.rating} count={party.reviewCount} size={12} /></div>
            )}
            {party.email ? (
              <div style={{ fontSize: 13, marginTop: 4 }}>
                <Flex gap={6} align="baseline">
                  <MailOutlined />
                  <a href={`mailto:${party.email}`} style={{ minWidth: 0, overflowWrap: "anywhere" }}>{party.email}</a>
                </Flex>
                <Flex gap={6} align="baseline">
                  <PhoneOutlined />
                  <a href={`tel:${party.phone}`}>{party.phone}</a>
                </Flex>
              </div>
            ) : (
              <Typography.Text type="secondary" style={{ display: "block", fontSize: 13 }}>
                Contact details are shared once the job is accepted.
              </Typography.Text>
            )}
          </div>
        </Flex>
      ) : (
        <Typography.Text type="secondary">{empty}</Typography.Text>
      )}
    </Card>
  );
}

function Actions({ job }: { job: Job }) {
  const { user } = useAuth();
  const { message } = App.useApp();
  const navigate = useNavigate();
  const accept = useAcceptJob();
  const cancel = useCancelJob();
  const isClient = user!.role === "CLIENT";
  const base = `/app/jobs/${job.id}`;

  const initialDone = !!job.initialCheckCompletedAt;
  const finalDone = !!job.finalCheckCompletedAt;

  // Clients and admins get read-only navigation; only clients can cancel.
  if (isClient || user!.role === "ADMIN") {
    return (
      <>
        {isClient && job.status === "LISTED" && (
          <Popconfirm
            title="Cancel this request?"
            description="Your payment will be refunded in full."
            okText="Cancel request"
            okButtonProps={{ danger: true }}
            cancelText="Keep it"
            onConfirm={() =>
              cancel.mutate(job.id, {
                onSuccess: () => message.success("Request cancelled and refunded."),
                onError: (e) => message.error(errorMessage(e)),
              })
            }
          >
            <Button danger loading={cancel.isPending}>Cancel request</Button>
          </Popconfirm>
        )}
        {initialDone && <Button icon={<FormOutlined />} onClick={() => navigate(`${base}/checks/initial`)}>Move-in report</Button>}
        {finalDone && <Button icon={<FormOutlined />} onClick={() => navigate(`${base}/checks/final`)}>Move-out report</Button>}
        {job.status === "COMPLETED" && (
          <Button type="primary" icon={<FileDoneOutlined />} onClick={() => navigate(`${base}/report`)}>Comparison report</Button>
        )}
      </>
    );
  }

  if (job.status === "LISTED") {
    return (
      <Popconfirm
        title="Accept this job?"
        description="You'll be responsible for both the move-in and move-out visits."
        okText="Accept"
        onConfirm={() =>
          accept.mutate(job.id, {
            onSuccess: () => message.success("Job accepted."),
            onError: (e) => message.error(errorMessage(e)),
          })
        }
      >
        <Button type="primary" loading={accept.isPending}>Accept job</Button>
      </Popconfirm>
    );
  }
  return (
    <>
      <Button
        type={job.status === "ACCEPTED" ? "primary" : "default"}
        icon={<FormOutlined />}
        onClick={() => navigate(`${base}/checks/initial`)}
      >
        {initialDone ? "Move-in check" : "Start move-in check"}
      </Button>
      {initialDone && (
        <Button
          type={job.status === "INITIAL_CHECK_DONE" ? "primary" : "default"}
          icon={<FormOutlined />}
          onClick={() => navigate(`${base}/checks/final`)}
        >
          {finalDone ? "Move-out check" : "Start move-out check"}
        </Button>
      )}
      {finalDone && (
        <Button type="primary" icon={<FileDoneOutlined />} onClick={() => navigate(`${base}/report`)}>Report</Button>
      )}
    </>
  );
}

export default function JobDetailPage() {
  const jobId = Number(useParams().jobId);
  const { user } = useAuth();
  const { message } = App.useApp();
  const job = useJob(jobId);
  const upload = useUploadJobImages(jobId);

  if (job.isLoading) return <FullPageSpinner />;
  if (job.error || !job.data) return <ErrorState error={job.error} onRetry={job.refetch} />;

  const j = job.data;
  const isClient = user!.role === "CLIENT";
  const canAddPhotos = isClient && j.status !== "COMPLETED" && j.status !== "CANCELLED" && j.images.length < 12;

  return (
    <>
      <PageHeader
        backTo={
          user!.role === "ADMIN" ? "/app/admin/jobs" : isClient || j.status !== "LISTED" ? "/app/jobs" : "/app/jobs/available"
        }
        title={
          <Space wrap>
            {j.packageName} inspection <StatusTag status={j.status} />
          </Space>
        }
        subtitle={`Job #${j.id} · ${statusMeta[j.status].hint[user!.role]}`}
        extra={<Actions job={j} />}
      />

      <Card style={{ marginBottom: 16 }}>
        <JobProgress job={j} />
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="Property" style={{ marginBottom: 16 }}>
            <Descriptions column={{ xs: 1, sm: 2, md: 2, lg: 2, xl: 2, xxl: 2 }} size="middle">
              <Descriptions.Item label="Address" span="filled">
                <div>
                  <EnvironmentOutlined style={{ marginRight: 6 }} />
                  {j.address}
                  {j.gpsLink && (
                    <a href={j.gpsLink} target="_blank" rel="noopener noreferrer" style={{ marginLeft: 8, whiteSpace: "nowrap" }}>
                      Open map
                    </a>
                  )}
                </div>
              </Descriptions.Item>
              <Descriptions.Item label="Package">{j.packageName}</Descriptions.Item>
              <Descriptions.Item label={isClient ? "Price paid" : "Fee"}>{formatMoney(j.price)}</Descriptions.Item>
              <Descriptions.Item label="Posted" span={j.acceptedAt ? 1 : "filled"}>{formatDateTime(j.postedAt)}</Descriptions.Item>
              {j.acceptedAt && <Descriptions.Item label="Accepted">{formatDateTime(j.acceptedAt)}</Descriptions.Item>}
              {j.places.length > 0 && (
                <Descriptions.Item label="Places to inspect" span="filled">
                  <Flex gap={6} wrap>{j.places.map((p) => <Tag key={p}>{p}</Tag>)}</Flex>
                </Descriptions.Item>
              )}
              {j.notes && (
                <Descriptions.Item label="Notes" span="filled">
                  <Typography.Paragraph style={{ marginBottom: 0, whiteSpace: "pre-wrap" }}>{j.notes}</Typography.Paragraph>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <Card
            title={`Photos (${j.images.length})`}
            extra={
              canAddPhotos && (
                <Upload
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  showUploadList={false}
                  beforeUpload={(_, list) => {
                    // Called once per file; only act on the last so the batch uploads together.
                    if (_ === list[list.length - 1]) {
                      upload.mutate(list, {
                        onSuccess: () => message.success("Photos added"),
                        onError: (e) => message.error(errorMessage(e)),
                      });
                    }
                    return false;
                  }}
                >
                  <Button icon={<CameraOutlined />} loading={upload.isPending}>Add photos</Button>
                </Upload>
              )
            }
          >
            {j.images.length === 0 ? (
              <EmptyState title="No photos" description={isClient ? "Add photos to help the inspector prepare." : undefined} />
            ) : (
              <Image.PreviewGroup>
                <Row gutter={[12, 12]}>
                  {j.images.map((img) => (
                    <Col xs={12} sm={8} md={6} key={img.id}>
                      <Image
                        src={fileUrl(img.url)}
                        alt="Property photo"
                        style={{ width: "100%", aspectRatio: "4 / 3", objectFit: "cover", borderRadius: 8 }}
                      />
                    </Col>
                  ))}
                </Row>
              </Image.PreviewGroup>
            )}
          </Card>
        </Col>

        <Col xs={24} lg={8}>
          <Space direction="vertical" size={16} style={{ width: "100%" }}>
            <PartyCard title="Client" party={j.client} empty="" />
            <PartyCard title="Inspector" party={j.inspector} empty="No inspector has accepted this job yet." />
            <VisitScheduler job={j} />
            <ReviewCard job={j} />
            {j.payment && (
              <Card title="Payment" size="small">
                <Descriptions column={1} size="small">
                  <Descriptions.Item label="Amount">{formatMoney(j.payment.amount)}</Descriptions.Item>
                  <Descriptions.Item label="Method">{paymentMethodLabel[j.payment.method]}</Descriptions.Item>
                  <Descriptions.Item label="Status">
                    <Tag color={j.payment.status === "PAID" ? "green" : "default"}>{j.payment.status === "PAID" ? "Paid" : "Refunded"}</Tag>
                  </Descriptions.Item>
                  <Descriptions.Item label="Reference">
                    <Typography.Text copyable style={{ fontSize: 12 }}>{j.payment.reference}</Typography.Text>
                  </Descriptions.Item>
                </Descriptions>
              </Card>
            )}
            {j.status === "CANCELLED" && <Alert type="warning" showIcon message={`Cancelled ${formatDateTime(j.cancelledAt)}`} />}
            {!isClient && j.status === "INITIAL_CHECK_DONE" && (
              <Alert type="info" showIcon message="Reminder" description={<>Record a move-out reading for every move-in item. <Link to={`/app/jobs/${j.id}/checks/final`}>Go to move-out check</Link></>} />
            )}
          </Space>
        </Col>
      </Row>
    </>
  );
}
