import { DownloadOutlined, PrinterOutlined } from "@ant-design/icons";
import { App, Button, Card, Col, Descriptions, Flex, Image, Row, Space, Statistic, Table, Typography, theme, type TableColumnsType } from "antd";
import { useState, type ReactNode } from "react";
import { errorMessage, fileUrl } from "../api/http";
import type { InspectionItem, Report, ReportRow } from "../api/types";
import { formatDate, formatDateTime } from "../lib/format";
import { PageHeader } from "./PageHeader";
import { RatingSummary } from "./Rating";
import { ConditionTag, OutcomeTag } from "./Tags";

function Side({ item }: { item: InspectionItem | null }) {
  if (!item) return <Typography.Text type="secondary">Not recorded</Typography.Text>;
  return (
    <Flex gap={10} align="flex-start">
      {item.photoUrl && (
        <Image src={fileUrl(item.photoUrl)} width={64} height={48} style={{ objectFit: "cover", borderRadius: 6 }} alt="" />
      )}
      <Space direction="vertical" size={2}>
        <ConditionTag condition={item.condition} />
        <Typography.Text style={{ fontSize: 13 }}>{item.description}</Typography.Text>
        {item.remark && <Typography.Text type="secondary" style={{ fontSize: 12 }}>{item.remark}</Typography.Text>}
      </Space>
    </Flex>
  );
}

interface Props {
  report: Report;
  backTo?: string;
  /** Extra header actions, e.g. the share button. */
  actions?: ReactNode;
}

/** The comparison report, used both in the app and on the public share page. */
export function ReportView({ report, backTo, actions }: Props) {
  const { token } = theme.useToken();
  const { message } = App.useApp();
  const [exporting, setExporting] = useState(false);
  const { job, rows, summary } = report;

  const exportPdf = async () => {
    setExporting(true);
    try {
      // Loaded on demand: the PDF renderer is large and only needed here.
      const { downloadReportPdf } = await import("../report/ReportPdf");
      await downloadReportPdf(report);
    } catch (e) {
      message.error(errorMessage(e, "Could not generate the PDF"));
    } finally {
      setExporting(false);
    }
  };

  const columns: TableColumnsType<ReportRow> = [
    { title: "Item", dataIndex: "itemName", width: 180, render: (v) => <Typography.Text strong>{v}</Typography.Text> },
    { title: "Move-in", key: "initial", render: (_, r) => <Side item={r.initial} /> },
    { title: "Move-out", key: "last", render: (_, r) => <Side item={r.last} /> },
    {
      title: "Verdict",
      key: "verdict",
      width: 150,
      filters: [
        { text: "Improved", value: "IMPROVED" },
        { text: "Unchanged", value: "UNCHANGED" },
        { text: "Deteriorated", value: "DETERIORATED" },
        { text: "New finding", value: "NEW_FINDING" },
      ],
      onFilter: (value, r) => r.outcome === value,
      render: (_, r) => <OutcomeTag outcome={r.outcome} label={r.assessmentLabel} />,
    },
  ];

  return (
    <>
      <PageHeader
        backTo={backTo}
        title="Comparison report"
        subtitle={`Job #${job.id} · ${job.address}`}
        extra={
          <>
            {actions}
            <Button icon={<PrinterOutlined />} onClick={() => window.print()}>Print</Button>
            <Button type="primary" icon={<DownloadOutlined />} loading={exporting} onClick={exportPdf}>Download PDF</Button>
          </>
        }
      />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        {[
          { title: "Items compared", value: summary.totalItems, color: token.colorText },
          { title: "Improved", value: summary.improved, color: token.colorSuccess },
          { title: "Unchanged", value: summary.unchanged, color: token.colorTextSecondary },
          { title: "Deteriorated", value: summary.deteriorated, color: token.colorError },
          { title: "New findings", value: summary.newFindings, color: token.colorWarning },
        ].map((s) => (
          <Col xs={12} md={8} lg={{ flex: "1 1 0" }} key={s.title}>
            <Card size="small">
              <Statistic title={s.title} value={s.value} valueStyle={{ color: s.color, fontWeight: 600 }} />
            </Card>
          </Col>
        ))}
      </Row>

      <Card style={{ marginBottom: 16 }}>
        <Descriptions column={{ xs: 1, sm: 1, md: 3, lg: 3, xl: 3, xxl: 3 }} size="small">
          <Descriptions.Item label="Package">{job.packageName}</Descriptions.Item>
          <Descriptions.Item label="Inspector">
            <Space wrap size={6}>
              {job.inspector?.fullName}
              {job.inspector?.employeeNo && `(${job.inspector.employeeNo})`}
              {job.inspector && <RatingSummary rating={job.inspector.rating} count={job.inspector.reviewCount} size={12} />}
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="Client">{job.client.fullName}</Descriptions.Item>
          <Descriptions.Item label="Move-in check">{formatDate(job.initialCheckCompletedAt)}</Descriptions.Item>
          <Descriptions.Item label="Move-out check">{formatDate(job.finalCheckCompletedAt)}</Descriptions.Item>
          <Descriptions.Item label="Generated">{formatDateTime(report.generatedAt)}</Descriptions.Item>
        </Descriptions>
      </Card>

      <Card styles={{ body: { padding: 0 } }}>
        <Table rowKey={(r) => `${r.initial?.id ?? "n"}-${r.last?.id ?? "n"}`} columns={columns} dataSource={rows} pagination={false} scroll={{ x: 820 }} />
      </Card>
    </>
  );
}
