import { Alert, Button, Form, Input, Result } from "antd";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { authApi } from "../../api/endpoints";
import { errorMessage } from "../../api/http";
import { AuthShell } from "./AuthShell";

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onFinish = async ({ password }: { password: string }) => {
    setLoading(true);
    setError(null);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Choose a new password" subtitle="You'll be signed out of other devices.">
      {done ? (
        <Result
          status="success"
          title="Password updated"
          extra={<Link to="/login"><Button type="primary">Log in</Button></Link>}
        />
      ) : !token ? (
        <Alert type="error" showIcon message="This reset link is incomplete." description={<Link to="/forgot-password">Request a new link</Link>} />
      ) : (
        <>
          {error && (
            <Alert
              type="error"
              showIcon
              message={error}
              description={<Link to="/forgot-password">Request a new link</Link>}
              style={{ marginBottom: 16 }}
            />
          )}
          <Form layout="vertical" requiredMark={false} onFinish={onFinish} size="large">
            <Form.Item name="password" label="New password" rules={[{ required: true, min: 8, max: 72 }]} hasFeedback>
              <Input.Password autoComplete="new-password" autoFocus />
            </Form.Item>
            <Form.Item
              name="confirm"
              label="Confirm password"
              dependencies={["password"]}
              hasFeedback
              rules={[
                { required: true },
                ({ getFieldValue }) => ({
                  validator: (_, v) =>
                    !v || v === getFieldValue("password") ? Promise.resolve() : Promise.reject(new Error("Passwords don't match")),
                }),
              ]}
            >
              <Input.Password autoComplete="new-password" />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>Update password</Button>
          </Form>
        </>
      )}
    </AuthShell>
  );
}
