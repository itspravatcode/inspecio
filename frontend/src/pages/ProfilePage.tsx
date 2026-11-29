import { CameraOutlined } from "@ant-design/icons";
import { useMutation } from "@tanstack/react-query";
import { App, Button, Card, Col, Descriptions, Flex, Form, Input, Row, Tag, Typography, Upload } from "antd";
import { userApi } from "../api/endpoints";
import { errorMessage } from "../api/http";
import type { ChangePasswordRequest, UpdateProfileRequest } from "../api/types";
import { useAuth } from "../auth/AuthContext";
import { PageHeader } from "../components/PageHeader";
import { RatingSummary } from "../components/Rating";
import { UserAvatar } from "../components/UserAvatar";
import { roleLabel } from "../lib/labels";
import { formatDate } from "../lib/format";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const { message } = App.useApp();
  const [pwForm] = Form.useForm<ChangePasswordRequest & { confirm: string }>();

  const update = useMutation({
    mutationFn: userApi.update,
    onSuccess: (u) => {
      setUser(u);
      message.success("Profile updated");
    },
    onError: (e) => message.error(errorMessage(e)),
  });
  const photo = useMutation({
    mutationFn: userApi.uploadPhoto,
    onSuccess: (u) => {
      setUser(u);
      message.success("Photo updated");
    },
    onError: (e) => message.error(errorMessage(e)),
  });
  const password = useMutation({
    mutationFn: userApi.changePassword,
    onSuccess: () => {
      pwForm.resetFields();
      message.success("Password changed");
    },
    onError: (e) => message.error(errorMessage(e)),
  });

  const u = user!;

  return (
    <>
      <PageHeader title="Profile" subtitle="Your contact details are shared with the other party once a job is accepted." />
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={8}>
          <Card>
            <Flex vertical align="center" gap={12}>
              <UserAvatar name={u.fullName} photoUrl={u.photoUrl} size={96} />
              <Upload
                accept="image/jpeg,image/png,image/webp"
                showUploadList={false}
                beforeUpload={(file) => {
                  photo.mutate(file);
                  return false;
                }}
              >
                <Button size="small" icon={<CameraOutlined />} loading={photo.isPending}>Change photo</Button>
              </Upload>
              <Typography.Title level={4} style={{ margin: 0 }}>{u.fullName}</Typography.Title>
              <Tag color="processing">{roleLabel[u.role]}</Tag>
            </Flex>
            <Descriptions column={1} size="small" style={{ marginTop: 24 }}>
              <Descriptions.Item label="Email">
                {u.email}{" "}
                {u.emailVerified ? <Tag color="green">Confirmed</Tag> : <Tag color="gold">Unconfirmed</Tag>}
              </Descriptions.Item>
              {u.role === "INSPECTOR" && (
                <Descriptions.Item label="Rating">
                  <RatingSummary rating={u.rating} count={u.reviewCount} />
                </Descriptions.Item>
              )}
              {u.employeeNo && <Descriptions.Item label="Employee no.">{u.employeeNo}</Descriptions.Item>}
              <Descriptions.Item label="Member since">{formatDate(u.createdAt)}</Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
        <Col xs={24} lg={16}>
          <Card title="Contact details" style={{ marginBottom: 16 }}>
            <Form<UpdateProfileRequest>
              layout="vertical"
              initialValues={{ fullName: u.fullName, phone: u.phone, address: u.address }}
              onFinish={(v) => update.mutate(v)}
            >
              <Row gutter={12}>
                <Col xs={24} sm={12}>
                  <Form.Item name="fullName" label="Full name" rules={[{ required: true, whitespace: true, max: 120 }]}>
                    <Input />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="phone" label="Phone" rules={[{ required: true }, { pattern: /^[+0-9 ()-]{7,30}$/, message: "Enter a valid phone number" }]}>
                    <Input />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="address" label="Address" rules={[{ required: true, whitespace: true, max: 500 }]}>
                <Input.TextArea autoSize={{ minRows: 2, maxRows: 4 }} />
              </Form.Item>
              <Button type="primary" htmlType="submit" loading={update.isPending}>Save changes</Button>
            </Form>
          </Card>
          <Card title="Change password">
            <Form form={pwForm} layout="vertical" onFinish={({ currentPassword, newPassword }) => password.mutate({ currentPassword, newPassword })}>
              <Form.Item name="currentPassword" label="Current password" rules={[{ required: true }]}>
                <Input.Password autoComplete="current-password" />
              </Form.Item>
              <Row gutter={12}>
                <Col xs={24} sm={12}>
                  <Form.Item name="newPassword" label="New password" rules={[{ required: true, min: 8, max: 72 }]}>
                    <Input.Password autoComplete="new-password" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="confirm"
                    label="Confirm new password"
                    dependencies={["newPassword"]}
                    rules={[
                      { required: true },
                      ({ getFieldValue }) => ({
                        validator: (_, v) =>
                          !v || v === getFieldValue("newPassword") ? Promise.resolve() : Promise.reject(new Error("Passwords don't match")),
                      }),
                    ]}
                  >
                    <Input.Password autoComplete="new-password" />
                  </Form.Item>
                </Col>
              </Row>
              <Button htmlType="submit" loading={password.isPending}>Update password</Button>
            </Form>
          </Card>
        </Col>
      </Row>
    </>
  );
}
