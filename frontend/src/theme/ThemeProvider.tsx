import { App as AntApp, ConfigProvider, theme } from "antd";
import { useEffect, type ReactNode } from "react";
import { useThemeStore } from "./themeStore";

export const BRAND = "#0f766e";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const mode = useThemeStore((s) => s.mode);
  const dark = mode === "dark";

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    document.documentElement.style.colorScheme = mode;
  }, [mode]);

  return (
    <ConfigProvider
      theme={{
        algorithm: dark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: BRAND,
          borderRadius: 10,
          fontFamily:
            "Inter, ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
          colorBgLayout: dark ? "#0b1110" : "#f4f7f6",
          // Explicit tints: the derived ones come out grey for this teal.
          colorPrimaryBg: dark ? "#10302b" : "#e6f4f1",
          colorPrimaryBgHover: dark ? "#16413a" : "#cdeae4",
          controlItemBgActive: dark ? "#10302b" : "#e6f4f1",
          controlItemBgActiveHover: dark ? "#16413a" : "#cdeae4",
        },
        components: {
          Layout: {
            headerBg: dark ? "#111917" : "#ffffff",
            siderBg: dark ? "#111917" : "#ffffff",
            headerPadding: "0 24px",
          },
          Menu: {
            itemBg: "transparent",
            subMenuItemBg: "transparent",
            // The brand teal is too dark to read on the dark selected background.
            itemSelectedColor: dark ? "#5eead4" : BRAND,
          },
          Card: { headerFontSize: 16 },
        },
      }}
    >
      <AntApp>{children}</AntApp>
    </ConfigProvider>
  );
}
