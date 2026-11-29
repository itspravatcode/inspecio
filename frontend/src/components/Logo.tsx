import { Link } from "react-router";
import { BRAND } from "../theme/ThemeProvider";

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="8" fill={BRAND} />
      <path d="M9 15.5 16 9l7 6.5V23a1 1 0 0 1-1 1h-4v-5h-4v5h-4a1 1 0 0 1-1-1z" fill="#fff" />
      <circle cx="22.5" cy="21.5" r="3.5" fill="none" stroke="#99f6e4" strokeWidth="2" />
      <path d="m25 24 2.5 2.5" stroke="#99f6e4" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ to = "/" }: { to?: string }) {
  return (
    <Link to={to} style={{ display: "inline-flex", alignItems: "center", gap: 10, color: "inherit" }}>
      <LogoMark />
      <span style={{ fontWeight: 700, fontSize: 20, letterSpacing: -0.3 }}>Inspecio</span>
    </Link>
  );
}
