import { Button, Flex, Layout, Space, Typography, theme } from "antd";
import { Link, Outlet } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";

const { Header, Content, Footer } = Layout;

export function PublicLayout() {
  const { user } = useAuth();
  const { token } = theme.useToken();

  return (
    <Layout style={{ minHeight: "100vh", background: "transparent" }}>
      <Header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          borderBottom: `1px solid ${token.colorBorderSecondary}`,
          backdropFilter: "saturate(180%) blur(8px)",
        }}
      >
        <Flex className="page" align="center" justify="space-between" style={{ height: "100%" }}>
          <Logo />
          <Space size="middle">
            <Space size="large" style={{ marginRight: 8 }} className="public-nav">
              <a href="/#how-it-works" style={{ color: token.colorText }}>How it works</a>
              <a href="/#pricing" style={{ color: token.colorText }}>Pricing</a>
              <a href="/#faq" style={{ color: token.colorText }}>FAQ</a>
            </Space>
            <ThemeToggle />
            {user ? (
              <Link to="/app">
                <Button type="primary">Open dashboard</Button>
              </Link>
            ) : (
              <>
                <Link to="/login">
                  <Button type="text">Log in</Button>
                </Link>
                <Link to="/register">
                  <Button type="primary">Get started</Button>
                </Link>
              </>
            )}
          </Space>
        </Flex>
      </Header>
      <Content>
        <Outlet />
      </Content>
      <Footer style={{ background: "transparent", borderTop: `1px solid ${token.colorBorderSecondary}` }}>
        <Flex className="page" justify="space-between" wrap gap={12}>
          <Typography.Text type="secondary">© {new Date().getFullYear()} Inspecio. Independent property inspections.</Typography.Text>
          <Typography.Text type="secondary">Move-in · Move-out · Comparison reports</Typography.Text>
        </Flex>
      </Footer>
    </Layout>
  );
}
