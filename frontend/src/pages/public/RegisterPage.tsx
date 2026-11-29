import { HomeOutlined, SafetyCertificateOutlined } from "@ant-design/icons";
import { Alert, Button, Card, Col, Form, Input, Row, Typography, theme } from "antd";
import { useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router";
import { errorMessage, fieldErrors } from "../../api/http";
import type { RegisterRequest, Role } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { AuthShell } from "./AuthShell";

const roles: { value: Role; title: string; text: string; icon: React.ReactNode }[] = [
  { value: "CLIENT", title: "I need an inspection", text: "Landlord or tenant", icon: <HomeOutlined /> },
  { value: "INSPECTOR", title: "I'm an inspector", text: "Find and perform jobs", icon: <SafetyCertificateOutlined /> },
];

function RolePicker({ value, onChange }: { value?: Role; onChange?: (r: Role) => void }) {
  const { token } = theme.useToken();
  return (
    <Row gutter={12}>
      {roles.map((r) => {
        const active = value === r.value;
        return (
          <Col span={12} key={r.value}>
            <Card
              hoverable
              size="small"
              role="radio"
              aria-checked={active}
              tabIndex={0}
              onClick={() => onChange?.(r.value)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && onChange?.(r.value)}
              style={{
                borderColor: active ? token.colorPrimary : undefined,
                background: active ? token.colorPrimaryBg : undefined,
                height: "100%",
              }}
            >
              <div style={{ fontSize: 20, color: token.colorPrimary }}>{r.icon}</div>
              <Typography.Text strong style={{ display: "block", marginTop: 4 }}>{r.title}</Typography.Text>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>{r.text}</Typography.Text>
            </Card>
          </Col>
        );
      })}
    </Row>
  );
}

export default function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form] = Form.useForm<RegisterRequest>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/app" replace />;

  const onFinish = async (values: RegisterRequest) => {
    setLoading(true);
    setError(null);
    try {
      await register(values);
      // New accounts must confirm their email first; the dashboard explains the next step.
      navigate("/app", { replace: true });
    } catch (e) {
      const fields = fieldErrors(e);
      if (Object.keys(fields).length) {
        form.setFields(Object.entries(fields).map(([name, msg]) => ({ name: name as keyof RegisterRequest, errors: [msg] })));
      } else {
        setError(errorMessage(e));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Create your account" subtitle={<>Already registered? <Link to="/login">Log in</Link></>}>
      {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={onFinish}
        initialValues={{ role: params.get("role") === "INSPECTOR" ? "INSPECTOR" : "CLIENT" }}
      >
        <Form.Item name="role" rules={[{ required: true }]}>
          <RolePicker />
        </Form.Item>
        <Form.Item name="fullName" label="Full name" rules={[{ required: true, whitespace: true, max: 120 }]}>
          <Input autoComplete="name" />
        </Form.Item>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: "email" }]}>
          <Input autoComplete="email" />
        </Form.Item>
        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="phone"
              label="Phone"
              rules={[{ required: true }, { pattern: /^[+0-9 ()-]{7,30}$/, message: "Enter a valid phone number" }]}
            >
              <Input autoComplete="tel" placeholder="+91 98765 43210" />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="password" label="Password" rules={[{ required: true, min: 8, max: 72 }]} hasFeedback>
              <Input.Password autoComplete="new-password" />
            </Form.Item>
          </Col>
        </Row>
        <Form.Item name="address" label="Address" rules={[{ required: true, whitespace: true, max: 500 }]}>
          <Input.TextArea autoSize={{ minRows: 2, maxRows: 4 }} autoComplete="street-address" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block size="large" loading={loading}>
          Create account
        </Button>
      </Form>
    </AuthShell>
  );
}
