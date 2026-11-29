import {
  CameraOutlined,
  CheckCircleFilled,
  FileProtectOutlined,
  SafetyCertificateOutlined,
  SwapOutlined,
} from "@ant-design/icons";
import { Button, Card, Col, Collapse, Flex, List, Row, Skeleton, Space, Steps, Tag, Typography, theme } from "antd";
import { Link } from "react-router";
import { usePricing } from "../../api/hooks";
import type { Condition, Outcome } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { ConditionTag, OutcomeTag } from "../../components/Tags";
import { formatMoney } from "../../lib/format";

const { Title, Paragraph, Text } = Typography;

const previewRows: { item: string; before: Condition; after: Condition; outcome: Outcome; label: string }[] = [
  { item: "Living room walls", before: "GOOD", after: "FAIR", outcome: "DETERIORATED", label: "Worn" },
  { item: "Kitchen tap", before: "FAIR", after: "FAIR", outcome: "UNCHANGED", label: "Unchanged" },
  { item: "Bedroom window", before: "POOR", after: "GOOD", outcome: "IMPROVED", label: "Repaired" },
];

const features = [
  { icon: <CameraOutlined />, title: "Photo evidence", text: "Every item is recorded with its condition, notes and a photo." },
  { icon: <SwapOutlined />, title: "Like-for-like comparison", text: "Each move-out reading is linked to its move-in item, so nothing is mismatched." },
  { icon: <FileProtectOutlined />, title: "Shareable PDF report", text: "A clear verdict per item that landlords and tenants can both rely on." },
  { icon: <SafetyCertificateOutlined />, title: "Independent inspectors", text: "Verified inspectors with no stake in the deposit." },
];

const faq = [
  {
    key: "1",
    label: "How does the inspection process work?",
    children:
      "You post a job and pay for a package. An inspector accepts it and records the property's condition at move-in, item by item, with photos. At the end of the tenancy the same inspector re-checks every item. You then get a comparison report that shows what changed.",
  },
  {
    key: "2",
    label: "What makes the Premium package different?",
    children:
      "Premium lets you list the exact places you want inspected, such as a balcony, garden or a specific bathroom. The price is the base fee plus a small charge per place.",
  },
  {
    key: "3",
    label: "How is damage assessed?",
    children:
      "Each item is rated Good, Fair or Poor at both visits. The report compares the two ratings and labels the item: Maintained, Worn, Damaged, Repaired and so on. It also flags anything new that wasn't there at move-in.",
  },
  {
    key: "4",
    label: "When can I see the results?",
    children:
      "The move-in report is available as soon as the inspector submits the first check. The full comparison report, with PDF download, is available once the move-out check is submitted.",
  },
];

export default function HomePage() {
  const { token } = theme.useToken();
  const { user } = useAuth();
  const pricing = usePricing();
  const ctaTo = user ? "/app" : "/register";

  return (
    <>
      <section className="hero-gradient" style={{ padding: "72px 24px 88px" }}>
        <div className="page">
        <Row gutter={[48, 48]} align="middle">
          <Col xs={24} lg={13}>
            <Tag color="processing" bordered={false} style={{ marginBottom: 16 }}>
              Move-in & move-out inspections
            </Tag>
            <Title style={{ fontSize: "clamp(34px, 5vw, 52px)", lineHeight: 1.1, margin: 0, letterSpacing: -1 }}>
              Settle deposit disputes with evidence, not arguments.
            </Title>
            <Paragraph type="secondary" style={{ fontSize: 18, marginTop: 20, maxWidth: 560 }}>
              Inspecio connects landlords and tenants with independent inspectors. They document the property before
              and after the tenancy and produce an item-by-item comparison report.
            </Paragraph>
            <Space size="middle" wrap style={{ marginTop: 12 }}>
              <Link to={ctaTo}>
                <Button type="primary" size="large">
                  {user ? "Go to dashboard" : "Book an inspection"}
                </Button>
              </Link>
              <Link to={user ? "/app" : "/register?role=INSPECTOR"}>
                <Button size="large">Become an inspector</Button>
              </Link>
            </Space>
            <Flex gap={24} wrap style={{ marginTop: 32 }}>
              {["No subscription", "Pay per inspection", "PDF reports"].map((t) => (
                <Text key={t} type="secondary">
                  <CheckCircleFilled style={{ color: token.colorPrimary, marginRight: 6 }} />
                  {t}
                </Text>
              ))}
            </Flex>
          </Col>
          <Col xs={24} lg={11}>
            <Card
              title="Comparison report"
              extra={<Tag color="green">Completed</Tag>}
              style={{ boxShadow: token.boxShadowSecondary }}
            >
              <List
                dataSource={previewRows}
                renderItem={(row) => (
                  <List.Item>
                    <Flex justify="space-between" align="center" style={{ width: "100%" }} gap={8} wrap>
                      <Text strong>{row.item}</Text>
                      <Space size={6}>
                        <ConditionTag condition={row.before} />
                        <Text type="secondary">→</Text>
                        <ConditionTag condition={row.after} />
                        <OutcomeTag outcome={row.outcome} label={row.label} />
                      </Space>
                    </Flex>
                  </List.Item>
                )}
              />
            </Card>
          </Col>
        </Row>
        </div>
      </section>

      <section style={{ padding: "72px 24px" }}>
        <div className="page">
          <Row gutter={[24, 24]}>
            {features.map((f) => (
              <Col xs={24} sm={12} lg={6} key={f.title}>
                <Card style={{ height: "100%" }}>
                  <div style={{ fontSize: 26, color: token.colorPrimary }}>{f.icon}</div>
                  <Title level={5} style={{ marginTop: 12 }}>{f.title}</Title>
                  <Text type="secondary">{f.text}</Text>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </section>

      <section id="how-it-works" style={{ padding: "72px 24px", background: token.colorBgContainer }}>
        <div className="page">
          <Title level={2} style={{ textAlign: "center" }}>How it works</Title>
          <Paragraph type="secondary" style={{ textAlign: "center", marginBottom: 48 }}>
            One workflow, two sides.
          </Paragraph>
          <Row gutter={[48, 48]}>
            <Col xs={24} md={12}>
              <Title level={4}>For landlords & tenants</Title>
              <Steps
                direction="vertical"
                current={-1}
                items={[
                  { title: "Post a request", description: "Pick a package, add the address and photos, and pay securely." },
                  { title: "An inspector accepts", description: "You get their contact details as soon as they accept." },
                  { title: "Move-in check", description: "Every item is documented with a condition and a photo." },
                  { title: "Move-out check & report", description: "Each item is re-checked and you get the comparison report." },
                ]}
              />
            </Col>
            <Col xs={24} md={12}>
              <Title level={4}>For inspectors</Title>
              <Steps
                direction="vertical"
                current={-1}
                items={[
                  { title: "Browse the job board", description: "See open requests with location, package and fee." },
                  { title: "Accept a job", description: "Claim it before anyone else does. It's yours from then on." },
                  { title: "Record the move-in check", description: "Add items from your phone, with photos, on site." },
                  { title: "Record the move-out check", description: "Re-check each item. The report is generated automatically." },
                ]}
              />
            </Col>
          </Row>
        </div>
      </section>

      <section id="pricing" style={{ padding: "72px 24px" }}>
        <div className="page">
          <Title level={2} style={{ textAlign: "center" }}>Simple, per-inspection pricing</Title>
          <Paragraph type="secondary" style={{ textAlign: "center", marginBottom: 48 }}>
            One price covers both visits and the final report.
          </Paragraph>
          <Row gutter={[24, 24]} justify="center">
            {pricing.isLoading &&
              [0, 1, 2].map((i) => (
                <Col xs={24} md={8} key={i}>
                  <Card><Skeleton active /></Card>
                </Col>
              ))}
            {pricing.data?.map((p) => {
              const featured = p.code === "STANDARD";
              return (
                <Col xs={24} md={8} key={p.code}>
                  <Card
                    style={{
                      height: "100%",
                      borderColor: featured ? token.colorPrimary : undefined,
                      borderWidth: featured ? 2 : 1,
                    }}
                  >
                    <Flex justify="space-between" align="center">
                      <Title level={4} style={{ margin: 0 }}>{p.name}</Title>
                      {featured && <Tag color="processing">Most popular</Tag>}
                    </Flex>
                    <div style={{ margin: "16px 0" }}>
                      <span style={{ fontSize: 36, fontWeight: 700 }}>{formatMoney(p.basePrice)}</span>
                      {p.customPlaces && <Text type="secondary"> + {formatMoney(p.pricePerPlace)} / place</Text>}
                    </div>
                    <Paragraph type="secondary">{p.description}</Paragraph>
                    <List
                      size="small"
                      split={false}
                      dataSource={p.features}
                      renderItem={(f) => (
                        <List.Item style={{ paddingInline: 0 }}>
                          <CheckCircleFilled style={{ color: token.colorPrimary, marginRight: 8 }} />
                          {f}
                        </List.Item>
                      )}
                    />
                    <Link to={user ? "/app/jobs/new" : "/register"}>
                      <Button block type={featured ? "primary" : "default"} style={{ marginTop: 16 }}>
                        Choose {p.name}
                      </Button>
                    </Link>
                  </Card>
                </Col>
              );
            })}
          </Row>
        </div>
      </section>

      <section id="faq" style={{ padding: "72px 24px", background: token.colorBgContainer }}>
        <div className="page" style={{ maxWidth: 800 }}>
          <Title level={2} style={{ textAlign: "center", marginBottom: 32 }}>Frequently asked questions</Title>
          <Collapse items={faq} size="large" defaultActiveKey={["1"]} />
        </div>
      </section>
    </>
  );
}
