import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development the Spring Boot API runs on :8080; requests to /api are proxied so the
// browser sees a single origin and no CORS configuration is needed.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: process.env.VITE_PROXY_TARGET ?? "http://localhost:8080",
        // Keep the browser's Host header so the API sees a same-origin request (no CORS needed).
        changeOrigin: false,
      },
    },
  },
  build: {
    chunkSizeWarningLimit: 1600,
  },
});
