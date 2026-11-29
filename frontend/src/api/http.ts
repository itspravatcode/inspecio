import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import type { AuthResponse, ProblemDetail } from "./types";

/** Base URL for the API. Empty means same origin (Vite proxy in dev, nginx in Docker). */
export const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

/**
 * The short-lived access token lives only in memory. The long-lived refresh token is an HttpOnly
 * cookie the browser sends to /api/auth/refresh, so page scripts never see it.
 */
let accessToken: string | null = null;

export const session = {
  token: () => accessToken,
  set: (token: string | null) => {
    accessToken = token;
  },
};

export const http = axios.create({ baseURL: API_BASE, withCredentials: true });

http.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

type SessionListener = { onRefreshed: (r: AuthResponse) => void; onExpired: () => void };
let listener: SessionListener | null = null;

/** The auth provider registers here to learn about silent refreshes and expired sessions. */
export function setSessionListener(next: SessionListener | null) {
  listener = next;
}

let refreshing: Promise<AuthResponse> | null = null;

/**
 * Exchanges the refresh cookie for a new access token. Concurrent callers share one request,
 * so a burst of 401s triggers a single refresh.
 */
export function refreshSession(): Promise<AuthResponse> {
  refreshing ??= axios
    .post<AuthResponse>(`${API_BASE}/api/auth/refresh`, null, { withCredentials: true })
    .then((r) => {
      if (r.status === 204 || !r.data) {
        throw new Error("No session");
      }
      accessToken = r.data.token;
      listener?.onRefreshed(r.data);
      return r.data;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

http.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const config = error.config as RetriableConfig | undefined;
    const isAuthCall = config?.url?.startsWith("/api/auth/");
    if (error.response?.status === 401 && config && !config._retried && !isAuthCall && accessToken) {
      config._retried = true;
      try {
        await refreshSession();
        return http(config);
      } catch {
        accessToken = null;
        listener?.onExpired();
      }
    }
    return Promise.reject(error);
  },
);

/** Turns any thrown value into a sentence that can be shown to the user. */
export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (axios.isAxiosError(error)) {
    const problem = error.response?.data as ProblemDetail | undefined;
    if (problem?.errors && Object.keys(problem.errors).length > 0) {
      return Object.entries(problem.errors)
        .map(([field, msg]) => `${humanize(field)} ${msg}`)
        .join(". ");
    }
    if (problem?.detail) return problem.detail;
    if (!error.response) return "Cannot reach the server. Check your connection.";
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/** Field-level validation errors from a 400 response, for mapping onto form fields. */
export function fieldErrors(error: unknown): Record<string, string> {
  if (axios.isAxiosError(error)) {
    return (error.response?.data as ProblemDetail | undefined)?.errors ?? {};
  }
  return {};
}

/** Resolves an API-relative file URL (e.g. /api/files/...) to an absolute URL. */
export function fileUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//.test(path)) return path;
  return `${API_BASE || window.location.origin}${path}`;
}

function humanize(field: string) {
  const words = field.replace(/([A-Z])/g, " $1").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}
