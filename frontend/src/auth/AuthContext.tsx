import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authApi, userApi } from "../api/endpoints";
import { setUnauthorizedListener, tokenStorage } from "../api/http";
import type { AuthResponse, LoginRequest, RegisterRequest, User } from "../api/types";

const USER_KEY = "inspecio.user";
const EXPIRES_KEY = "inspecio.expiresAt";

interface AuthContextValue {
  user: User | null;
  /** False until a stored session has been checked against the server. */
  ready: boolean;
  login: (body: LoginRequest) => Promise<User>;
  register: (body: RegisterRequest) => Promise<User>;
  logout: () => void;
  setUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredUser(): User | null {
  const token = tokenStorage.get();
  const expiresAt = localStorage.getItem(EXPIRES_KEY);
  if (!token || !expiresAt || new Date(expiresAt).getTime() <= Date.now()) {
    return null;
  }
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) ?? "null") as User | null;
  } catch {
    return null;
  }
}

function clearStorage() {
  tokenStorage.clear();
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(EXPIRES_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUserState] = useState<User | null>(readStoredUser);
  const [ready, setReady] = useState(() => readStoredUser() === null);

  const setUser = useCallback((next: User) => {
    localStorage.setItem(USER_KEY, JSON.stringify(next));
    setUserState(next);
  }, []);

  const logout = useCallback(() => {
    clearStorage();
    setUserState(null);
    queryClient.clear();
  }, [queryClient]);

  const startSession = useCallback(
    (response: AuthResponse) => {
      queryClient.clear();
      tokenStorage.set(response.token);
      localStorage.setItem(EXPIRES_KEY, response.expiresAt);
      setUser(response.user);
      return response.user;
    },
    [queryClient, setUser],
  );

  // Revalidate a stored session once on load so stale profile data and revoked accounts are caught.
  useEffect(() => {
    if (!readStoredUser()) {
      clearStorage();
      return;
    }
    userApi
      .me()
      .then(setUser)
      .catch(() => logout())
      .finally(() => setReady(true));
  }, [logout, setUser]);

  // Log out automatically when the token expires or the API rejects it.
  useEffect(() => {
    setUnauthorizedListener(logout);
    return () => setUnauthorizedListener(null);
  }, [logout]);

  useEffect(() => {
    if (!user) return;
    const expiresAt = localStorage.getItem(EXPIRES_KEY);
    if (!expiresAt) return;
    const ms = new Date(expiresAt).getTime() - Date.now();
    const timer = window.setTimeout(logout, Math.max(ms, 0));
    return () => window.clearTimeout(timer);
  }, [user, logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      ready,
      login: (body) => authApi.login(body).then(startSession),
      register: (body) => authApi.register(body).then(startSession),
      logout,
      setUser,
    }),
    [user, ready, startSession, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
