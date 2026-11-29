import { Alert, App, Button } from "antd";
import { useState } from "react";
import { authApi } from "../api/endpoints";
import { errorMessage } from "../api/http";
import { useAuth } from "../auth/AuthContext";

/** Account-level prompts shown at the top of every signed-in page until resolved. */
export function AccountBanners() {
  const { user, reloadUser } = useAuth();
  const { message } = App.useApp();
  const [sending, setSending] = useState(false);
  if (!user) return null;

  const resend = async () => {
    setSending(true);
    try {
      await authApi.resendVerification();
      message.success(`We sent a new link to ${user.email}`);
    } catch (e) {
      message.error(errorMessage(e));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {!user.emailVerified && (
        <Alert
          className="no-print"
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
          message="Confirm your email address"
          description={`We sent a confirmation link to ${user.email}. You need to confirm it before you can ${
            user.role === "CLIENT" ? "book inspections" : "accept jobs"
          }.`}
          action={
            <Flex>
              <Button size="small" onClick={() => reloadUser()}>I've confirmed</Button>
              <Button size="small" type="primary" loading={sending} onClick={resend}>Resend link</Button>
            </Flex>
          }
        />
      )}
      {user.role === "INSPECTOR" && !user.inspectorVerified && (
        <Alert
          className="no-print"
          type="info"
          showIcon
          style={{ marginBottom: 16 }}
          message="Your inspector account is awaiting approval"
          description="Our team reviews new inspectors before they can see the job board. We'll notify you as soon as you're approved."
        />
      )}
    </>
  );
}

function Flex({ children }: { children: React.ReactNode }) {
  return <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{children}</div>;
}
