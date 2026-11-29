import {
  AppstoreOutlined,
  AuditOutlined,
  FileSearchOutlined,
  LogoutOutlined,
  MenuOutlined,
  PlusCircleOutlined,
  ProfileOutlined,
  TeamOutlined,
  UnorderedListOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Button, Dropdown, Flex, Grid, Layout, Menu, Typography, theme, type MenuProps } from "antd";
import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { AccountBanners } from "../components/AccountBanners";
import { Logo } from "../components/Logo";
import { NotificationBell } from "../components/NotificationBell";
import { ThemeToggle } from "../components/ThemeToggle";
import { UserAvatar } from "../components/UserAvatar";

const { Header, Sider, Content } = Layout;

export function AppLayout() {
  const { user, logout } = useAuth();
  const { token } = theme.useToken();
  const screens = Grid.useBreakpoint();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  if (!user) return null;
  const isClient = user.role === "CLIENT";
  const mobile = !screens.lg;

  const roleItems: Record<typeof user.role, NonNullable<MenuProps["items"]>> = {
    CLIENT: [
      { key: "/app", icon: <AppstoreOutlined />, label: "Dashboard" },
      { key: "/app/jobs/new", icon: <PlusCircleOutlined />, label: "New inspection" },
      { key: "/app/jobs", icon: <UnorderedListOutlined />, label: "My inspections" },
    ],
    INSPECTOR: [
      { key: "/app", icon: <AppstoreOutlined />, label: "Dashboard" },
      { key: "/app/jobs/available", icon: <FileSearchOutlined />, label: "Job board" },
      { key: "/app/jobs", icon: <UnorderedListOutlined />, label: "My assignments" },
    ],
    ADMIN: [
      { key: "/app/admin", icon: <AppstoreOutlined />, label: "Overview" },
      { key: "/app/admin/users", icon: <TeamOutlined />, label: "Users" },
      { key: "/app/admin/jobs", icon: <AuditOutlined />, label: "All jobs" },
    ],
  };
  const items: MenuProps["items"] = [
    ...roleItems[user.role],
    { key: "/app/profile", icon: <UserOutlined />, label: "Profile" },
  ];
  const workspace = { CLIENT: "Client workspace", INSPECTOR: "Inspector workspace", ADMIN: "Admin console" }[user.role];

  // Highlight the most specific menu entry that matches the current path.
  const selected =
    items
      .map((i) => String(i!.key))
      .filter((key) => location.pathname === key || (key !== "/app" && location.pathname.startsWith(key + "/")))
      .sort((a, b) => b.length - a.length)[0] ??
    (user.role === "ADMIN" ? "/app/admin/jobs" : location.pathname === "/app" ? "/app" : "/app/jobs");

  const userMenu: MenuProps["items"] = [
    { key: "profile", icon: <ProfileOutlined />, label: "Profile", onClick: () => navigate("/app/profile") },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      danger: true,
      label: "Log out",
      onClick: () => {
        logout().finally(() => navigate("/login"));
      },
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      {mobile && drawerOpen && (
        <div
          aria-hidden
          onClick={() => setDrawerOpen(false)}
          style={{ position: "fixed", inset: 0, background: token.colorBgMask, zIndex: 19 }}
        />
      )}
      <Sider
        width={240}
        collapsedWidth={mobile ? 0 : 72}
        collapsed={mobile ? !drawerOpen : collapsed}
        trigger={null}
        style={{
          borderRight: `1px solid ${token.colorBorderSecondary}`,
          position: mobile ? "fixed" : "sticky",
          zIndex: 20,
          top: 0,
          left: 0,
          height: "100vh",
        }}
      >
        <div style={{ height: 64, display: "flex", alignItems: "center", padding: collapsed && !mobile ? "0 20px" : "0 24px", overflow: "hidden" }}>
          <Logo to="/app" />
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selected]}
          items={items}
          onClick={({ key }) => {
            navigate(key);
            setDrawerOpen(false);
          }}
          style={{ borderInlineEnd: "none", padding: "8px" }}
        />
      </Sider>
      <Layout>
        <Header style={{ padding: mobile ? "0 12px" : undefined, borderBottom: `1px solid ${token.colorBorderSecondary}`, position: "sticky", top: 0, zIndex: 9 }}>
          <Flex justify="space-between" align="center" style={{ height: "100%" }}>
            <Flex align="center" gap={8}>
              {mobile ? (
                <Button type="text" icon={<MenuOutlined />} aria-label="Open menu" onClick={() => setDrawerOpen(true)} />
              ) : (
                <Button
                  type="text"
                  icon={<MenuOutlined />}
                  aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                  onClick={() => setCollapsed((c) => !c)}
                />
              )}
              <Typography.Text type="secondary" ellipsis>
                {workspace}
                {user.employeeNo ? ` · ${user.employeeNo}` : ""}
              </Typography.Text>
            </Flex>
            <Flex align="center" gap={8}>
              {isClient && !mobile && (
                <Link to="/app/jobs/new">
                  <Button type="primary" icon={<PlusCircleOutlined />}>
                    New inspection
                  </Button>
                </Link>
              )}
              <NotificationBell />
              <ThemeToggle />
              <Dropdown menu={{ items: userMenu }} trigger={["click"]} placement="bottomRight">
                <Button type="text" style={{ height: 44, padding: "0 8px" }}>
                  <Flex align="center" gap={8}>
                    <UserAvatar name={user.fullName} photoUrl={user.photoUrl} size={32} />
                    {!mobile && <span style={{ fontWeight: 500 }}>{user.fullName}</span>}
                  </Flex>
                </Button>
              </Dropdown>
            </Flex>
          </Flex>
        </Header>
        <Content style={{ padding: mobile ? 16 : 32 }}>
          <div className="page">
            <AccountBanners />
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}
