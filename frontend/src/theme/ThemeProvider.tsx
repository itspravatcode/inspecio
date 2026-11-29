import { App as AntApp, ConfigProvider, theme } from "antd";
import { useLayoutEffect, type ReactNode } from "react";
import { useThemeStore } from "./themeStore";
import { cssVariables, fonts, palettes, radius } from "./tokens";

/** Brand colour for static marks (logo, avatars). */
export const BRAND = palettes.light.accent;

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useThemeStore((s) => s.mode);
  const dark = mode === "dark";
  const p = palettes[mode];

  // Layout effect: variables are in place before the first paint, so there is no flash.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = mode;
    root.style.colorScheme = mode;
    for (const [name, value] of Object.entries(cssVariables(mode))) {
      root.style.setProperty(name, value);
    }
  }, [mode]);

  return (
    <ConfigProvider
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          fontFamily: fonts.body,
          colorPrimary: p.accent,
          colorLink: p.accentText,
          // Info (progress bars, info alerts) uses the accent, with explicit tints; no default blue.
          colorInfo: p.accent,
          colorInfoBg: p.accentSoft,
          colorInfoBorder: p.border,
          colorSuccess: p.success,
          colorWarning: p.warning,
          colorError: p.danger,
          colorText: p.text,
          colorTextSecondary: p.textMuted,
          colorTextTertiary: p.textSubtle,
          colorBgLayout: p.bg,
          colorBgContainer: p.surface,
          colorBorder: p.borderStrong,
          colorBorderSecondary: p.border,
          colorFillAlter: p.sunken,
          colorPrimaryBg: p.accentSoft,
          colorPrimaryBgHover: p.accentSoft,
          controlItemBgActive: p.accentSoft,
          controlItemBgActiveHover: p.accentSoft,
          borderRadius: radius.md,
          borderRadiusSM: radius.sm,
          borderRadiusLG: radius.lg,
          boxShadow: p.shadowMd,
          boxShadowSecondary: p.shadowMd,
          boxShadowTertiary: p.shadowSm,
        },
        components: {
          Layout: { headerBg: p.surface, siderBg: p.surface, headerPadding: "0 24px", bodyBg: p.bg },
          Menu: { itemBg: "transparent", subMenuItemBg: "transparent", itemSelectedColor: p.accentText },
          Card: { headerFontSize: 16 },
          Button: { primaryShadow: "none", defaultShadow: "none", dangerShadow: "none" },
          Table: { headerBg: p.sunken },
        },
      }}
    >
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}
