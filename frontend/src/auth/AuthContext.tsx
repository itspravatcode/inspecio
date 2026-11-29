import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { authApi, userApi } from "../api/endpoints";
import { refreshSession, session, setSessionListener } from "../api/http";
import type { AuthResponse, LoginRequest, RegisterRequest, User } from "../api/types";

interface AuthContextValue {
  user: User | null;
  /** False until the initial silent refresh has settled. */
  ready: boolean;
  login: (body: LoginRequest) => Promise<User>;
  register: (body: RegisterRequest) => Promise<User>;
  logout: () => Promise<void>;
  setUser: (user: User) => void;
  /** Re-reads the profile, e.g. after verifying the email in another tab. */
  reloadUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Keys used by the previous token-in-localStorage scheme; removed so nothing sensitive lingers.
const LEGACY_KEYS = ["inspecio.token", "inspecio.user", "inspecio.expiresAt"];

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const started = useRef(false);

  const endSession = useCallback(() => {
    session.set(null);
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const startSession = useCallback(
    (response: AuthResponse) => {
      queryClient.clear();
      session.set(response.token);
      setUser(response.user);
      return response.user;
    },
    [queryClient],
  );

  useEffect(() => {
    setSessionListener({ onRefreshed: (r) => setUser(r.user), onExpired: endSession });
    return () => setSessionListener(null);
  }, [endSession]);

  // Restore the session from the HttpOnly refresh cookie (runs once, even under StrictMode).
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
    refreshSession()
      .catch(() => session.set(null))
      .finally(() => setReady(true));
  }, []);

  // Renew the access token shortly before it expires, so active users never hit a 401.
  useEffect(() => {
    if (!user) return;
    const timer = window.setInterval(() => {
      refreshSession().catch(endSession);
    }, 12 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [user, endSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      login: (body) => authApi.login(body).then(startSession),
      register: (body) => authApi.register(body).then(startSession),
      logout: async () => {
        try {
          await authApi.logout();
        } finally {
          endSession();
        }
      },
      setUser,
      reloadUser: () => userApi.me().then(setUser),
    }),
    [user, ready, startSession, endSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
