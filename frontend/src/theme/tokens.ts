/**
 * Design tokens: the single source for colour, type, spacing, radius and shadow.
 * ThemeProvider publishes them as CSS variables (--color-*, --font-*, --space-*, --radius-*,
 * --shadow-*) and maps them onto Ant Design's theme, so CSS and components stay in sync.
 */

export const fonts = {
  heading: '"Fraunces Variable", Georgia, "Times New Roman", serif',
  body: '"Inter Variable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
};

/** Fluid type scale (rem). Display/h1 scale with the viewport; the rest are fixed. */
export const type = {
  display: "clamp(2.5rem, 1.6rem + 3.6vw, 4.25rem)",
  h1: "clamp(2rem, 1.5rem + 2vw, 2.75rem)",
  h2: "clamp(1.6rem, 1.35rem + 1vw, 2.1rem)",
  h3: "1.25rem",
  lede: "1.1875rem",
  body: "1rem",
  small: "0.875rem",
  micro: "0.75rem",
};

/** 4px-based spacing scale. */
export const space = { 1: 4, 2: 8, 3: 12, 4: 16, 5: 24, 6: 32, 7: 48, 8: 64, 9: 96, 10: 128 } as const;

export const radius = { sm: 6, md: 10, lg: 14 } as const;

export interface Palette {
  bg: string;
  surface: string;
  sunken: string;
  text: string;
  textMuted: string;
  textSubtle: string;
  border: string;
  borderStrong: string;
  accent: string;
  accentHover: string;
  /** Accent used for text and links (tuned for contrast on bg). */
  accentText: string;
  accentSoft: string;
  onAccent: string;
  success: string;
  warning: string;
  danger: string;
  shadowSm: string;
  shadowMd: string;
}

export const palettes: Record<"light" | "dark", Palette> = {
  light: {
    bg: "#f7f6f2",
    surface: "#ffffff",
    sunken: "#efede7",
    text: "#1b1a17",
    textMuted: "#5d5a53",
    textSubtle: "#8a867c",
    border: "#e4e1d9",
    borderStrong: "#cfcbc1",
    accent: "#0f766e",
    accentHover: "#115e59",
    accentText: "#0f766e",
    accentSoft: "#e6f1ee",
    onAccent: "#ffffff",
    success: "#2f7d4f",
    warning: "#a16207",
    danger: "#b42318",
    shadowSm: "0 1px 2px rgba(27, 26, 23, 0.06)",
    shadowMd: "0 1px 2px rgba(27, 26, 23, 0.05), 0 10px 24px -14px rgba(27, 26, 23, 0.22)",
  },
  dark: {
    bg: "#121211",
    surface: "#1a1a18",
    sunken: "#222220",
    text: "#edece8",
    textMuted: "#b0ada4",
    textSubtle: "#85827a",
    border: "#2d2c29",
    borderStrong: "#3d3b37",
    accent: "#2a9d92",
    accentHover: "#35b3a6",
    accentText: "#5fd3c6",
    accentSoft: "#14302c",
    onAccent: "#0b1312",
    success: "#5bbf85",
    warning: "#e0b04a",
    danger: "#f07167",
    shadowSm: "0 1px 2px rgba(0, 0, 0, 0.4)",
    shadowMd: "0 1px 2px rgba(0, 0, 0, 0.4), 0 10px 24px -14px rgba(0, 0, 0, 0.7)",
  },
};

const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** All tokens for a mode as CSS custom properties. */
export function cssVariables(mode: "light" | "dark"): Record<string, string> {
  const vars: Record<string, string> = {
    "--font-heading": fonts.heading,
    "--font-body": fonts.body,
  };
  for (const [k, v] of Object.entries(palettes[mode])) {
    vars[k.startsWith("shadow") ? `--${kebab(k)}` : `--color-${kebab(k)}`] = v;
  }
  for (const [k, v] of Object.entries(type)) vars[`--text-${k}`] = v;
  for (const [k, v] of Object.entries(space)) vars[`--space-${k}`] = `${v}px`;
  for (const [k, v] of Object.entries(radius)) vars[`--radius-${k}`] = `${v}px`;
  return vars;
}
