import { LockOutlined, MailOutlined } from "@ant-design/icons";
import { Alert, Button, Form, Input, Typography } from "antd";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { errorMessage } from "../../api/http";
import type { LoginRequest } from "../../api/types";
import { useAuth } from "../../auth/AuthContext";
import { AuthShell } from "./AuthShell";

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/app";
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to={from} replace />;

  const onFinish = async (values: LoginRequest) => {
    setLoading(true);
    setError(null);
    try {
      await login(values);
      navigate(from, { replace: true });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle={
        <>
          New to Inspecio? <Link to="/register">Create an account</Link>
        </>
      }
    >
      {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
      <Form layout="vertical" requiredMark={false} onFinish={onFinish} size="large">
        <Form.Item name="email" label="Email" rules={[{ required: true, type: "email", message: "Enter a valid email" }]}>
          <Input prefix={<MailOutlined />} autoComplete="email" autoFocus />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          extra={<Link to="/forgot-password">Forgot password?</Link>}
          rules={[{ required: true, message: "Enter your password" }]}
        >
          <Input.Password prefix={<LockOutlined />} autoComplete="current-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading}>
          Log in
        </Button>
      </Form>
      {import.meta.env.DEV && (
        <Alert
          type="info"
          style={{ marginTop: 24 }}
          message="Demo accounts"
          description={
            <Typography.Text style={{ fontSize: 13 }}>
              client@ · inspector@ · admin@inspecio.dev
              <br />
              Password: <Typography.Text code>Password123!</Typography.Text>
            </Typography.Text>
          }
        />
      )}
    </AuthShell>
  );
}
