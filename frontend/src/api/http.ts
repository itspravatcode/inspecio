import axios, { AxiosError } from "axios";
import type { ProblemDetail } from "./types";

const TOKEN_KEY = "inspecio.token";

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token: string) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

/** Base URL for the API. Empty means same origin (Vite proxy in dev, nginx in Docker). */
export const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");

export const http = axios.create({ baseURL: API_BASE });

http.interceptors.request.use((config) => {
  const token = tokenStorage.get();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

type UnauthorizedListener = () => void;
let onUnauthorized: UnauthorizedListener | null = null;

/** The auth provider registers here so an expired token anywhere logs the user out. */
export function setUnauthorizedListener(listener: UnauthorizedListener | null) {
  onUnauthorized = listener;
}

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const isAuthCall = error.config?.url?.startsWith("/api/auth/");
    if (error.response?.status === 401 && !isAuthCall && tokenStorage.get()) {
      onUnauthorized?.();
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
