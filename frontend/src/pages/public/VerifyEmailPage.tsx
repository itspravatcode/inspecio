import { Button, Result, Spin } from "antd";
import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { authApi } from "../../api/endpoints";
import { errorMessage } from "../../api/http";
import { useAuth } from "../../auth/AuthContext";
import { AuthShell } from "./AuthShell";

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const { user, setUser } = useAuth();
  const [state, setState] = useState<{ status: "pending" | "ok" | "error"; message?: string }>({ status: "pending" });
  const sent = useRef(false);

  useEffect(() => {
    // Tokens are single-use: guard against StrictMode's double effect.
    if (sent.current) return;
    sent.current = true;
    if (!token) {
      setState({ status: "error", message: "This link is missing its token." });
      return;
    }
    authApi
      .verifyEmail(token)
      .then((verified) => {
        if (user && user.id === verified.id) setUser(verified);
        setState({ status: "ok" });
      })
      .catch((e) => setState({ status: "error", message: errorMessage(e) }));
  }, [token, user, setUser]);

  return (
    <AuthShell title="Email confirmation" subtitle="">
      {state.status === "pending" ? (
        <div style={{ textAlign: "center", padding: 32 }}><Spin /></div>
      ) : state.status === "ok" ? (
        <Result
          status="success"
          title="Your email is confirmed"
          extra={<Link to={user ? "/app" : "/login"}><Button type="primary">{user ? "Go to dashboard" : "Log in"}</Button></Link>}
        />
      ) : (
        <Result
          status="warning"
          title="We couldn't confirm your email"
          subTitle={`${state.message} You can request a new link from your dashboard.`}
          extra={<Link to={user ? "/app" : "/login"}><Button>{user ? "Go to dashboard" : "Log in"}</Button></Link>}
        />
      )}
    </AuthShell>
  );
}
