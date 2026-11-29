import { MailOutlined } from "@ant-design/icons";
import { Alert, Button, Form, Input, Result } from "antd";
import { useState } from "react";
import { Link } from "react-router";
import { authApi } from "../../api/endpoints";
import { errorMessage } from "../../api/http";
import { AuthShell } from "./AuthShell";

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onFinish = async ({ email }: { email: string }) => {
    setLoading(true);
    setError(null);
    try {
      await authApi.forgotPassword(email);
      setSentTo(email);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Reset your password" subtitle={<>Remembered it? <Link to="/login">Log in</Link></>}>
      {sentTo ? (
        <Result
          status="success"
          title="Check your inbox"
          subTitle={`If an account exists for ${sentTo}, we've sent a link to reset the password. It expires in one hour.`}
        />
      ) : (
        <>
          {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
          <Form layout="vertical" requiredMark={false} onFinish={onFinish} size="large">
            <Form.Item name="email" label="Email" rules={[{ required: true, type: "email", message: "Enter a valid email" }]}>
              <Input prefix={<MailOutlined />} autoComplete="email" autoFocus />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>Send reset link</Button>
          </Form>
        </>
      )}
    </AuthShell>
  );
}
