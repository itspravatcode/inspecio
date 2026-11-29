import { MoonOutlined, SunOutlined } from "@ant-design/icons";
import { Button, Tooltip } from "antd";
import { useThemeStore } from "../theme/themeStore";

export function ThemeToggle() {
  const { mode, toggle } = useThemeStore();
  const next = mode === "dark" ? "light" : "dark";
  return (
    <Tooltip title={`Switch to ${next} mode`}>
      <Button
        type="text"
        shape="circle"
        aria-label={`Switch to ${next} mode`}
        icon={mode === "dark" ? <SunOutlined /> : <MoonOutlined />}
        onClick={toggle}
      />
    </Tooltip>
  );
}
