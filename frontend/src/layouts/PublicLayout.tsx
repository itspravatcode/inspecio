import { Button } from "antd";
import { Link, Outlet } from "react-router";
import { useAuth } from "../auth/AuthContext";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";
import "../pages/public/public.css";

export function PublicHeader({ nav = true }: { nav?: boolean }) {
  const { user } = useAuth();
  return (
    <header className="pub-header no-print">
      <div className="pub-container pub-header-inner">
        <Logo />
        {nav && (
          <nav className="pub-nav" aria-label="Main">
            <a href="/#how-it-works">How it works</a>
            <a href="/#pricing">Pricing</a>
            <a href="/#faq">Questions</a>
          </nav>
        )}
        <div className="pub-header-actions">
          <ThemeToggle />
          {user ? (
            <Link to="/app">
              <Button type="primary">Open dashboard</Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="pub-link pub-login">
                Log in
              </Link>
              <Link to="/register">
                <Button type="primary">Get started</Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="pub-footer no-print">
      <div className="pub-container">
        <span>© {new Date().getFullYear()} Inspecio</span>
        <span>Independent move-in and move-out inspections</span>
      </div>
    </footer>
  );
}

export function PublicLayout() {
  return (
    <div className="pub">
      <PublicHeader />
      <main>
        <Outlet />
      </main>
      <PublicFooter />
    </div>
  );
}
