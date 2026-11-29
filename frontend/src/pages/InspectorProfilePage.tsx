import { Card, Col, Empty, Flex, List, Row, Typography } from "antd";
import { useParams } from "react-router";
import { useInspectorProfile } from "../api/hooks";
import { ErrorState, FullPageSpinner } from "../components/Feedback";
import { PageHeader } from "../components/PageHeader";
import { RatingSummary, Stars } from "../components/Rating";
import { UserAvatar } from "../components/UserAvatar";
import { formatDate } from "../lib/format";

export default function InspectorProfilePage() {
  const id = Number(useParams().inspectorId);
  const profile = useInspectorProfile(id);

  if (profile.isLoading) return <FullPageSpinner />;
  if (profile.error || !profile.data) return <ErrorState error={profile.error} onRetry={profile.refetch} />;
  const p = profile.data;

  return (
    <>
      <PageHeader title="Inspector profile" />
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card>
            <Flex vertical align="center" gap={8}>
              <UserAvatar name={p.fullName} photoUrl={p.photoUrl} size={88} />
              <Typography.Title level={4} style={{ margin: 0 }}>{p.fullName}</Typography.Title>
              {p.employeeNo && <Typography.Text type="secondary">{p.employeeNo}</Typography.Text>}
              <RatingSummary rating={p.rating} count={p.reviewCount} size={15} />
              <Typography.Text type="secondary" style={{ fontSize: 13 }}>Inspector since {formatDate(p.memberSince)}</Typography.Text>
            </Flex>
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="Reviews">
            {p.reviews.length === 0 ? (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No reviews yet" />
            ) : (
              <List
                dataSource={p.reviews}
                renderItem={(r) => (
                  <List.Item>
                    <div>
                      <Flex gap={8} align="center" wrap>
                        <Stars value={r.rating} />
                        <Typography.Text strong>{r.clientFirstName}</Typography.Text>
                        <Typography.Text type="secondary" style={{ fontSize: 12 }}>{formatDate(r.createdAt)}</Typography.Text>
                      </Flex>
                      {r.comment && <Typography.Paragraph style={{ margin: "6px 0 0" }}>{r.comment}</Typography.Paragraph>}
                    </div>
                  </List.Item>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>
    </>
  );
}
