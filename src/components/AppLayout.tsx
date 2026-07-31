import { Link, useLocation } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useAuthStore } from "@/lib/auth-store";
import {
  LayoutDashboard,
  Briefcase,
  Plus,
  Settings,
  Search,
} from "lucide-react";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/applications", label: "Applications", icon: Briefcase },
  { to: "/add", label: "Add", icon: Plus },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function AppLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  return (
    <div className="flex min-h-screen bg-background text-foreground pb-16 md:pb-0">
      <aside
        className="hidden w-60 shrink-0 flex-col border-r px-3 py-5 md:flex"
        style={{ backgroundColor: "var(--sidebar-bg)" }}
      >
        <div className="mb-6 px-2">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-foreground text-background text-sm font-bold">
              J
            </div>
            <span className="text-sm font-semibold">JobTrack</span>
          </div>
        </div>

        <div className="mb-4 px-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Workspace
        </div>

        <nav className="flex flex-col gap-0.5">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active =
              to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-accent text-foreground font-medium"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {label === "Add" ? "Add Application" : label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto px-2 pt-4 text-xs text-muted-foreground truncate">
          {user?.email ?? ""}
        </div>
      </aside>

      <main className="flex-1 flex flex-col min-h-0">
        <header className="flex items-center justify-between border-b px-4 md:px-6 py-3 bg-background/80 backdrop-blur-md sticky top-0 z-10">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Search className="h-4 w-4" />
            <span className="hidden sm:inline">Search applications…</span>
            <span className="sm:hidden">Search…</span>
          </div>
          <Link
            to="/add"
            className="inline-flex items-center gap-1.5 rounded-md bg-foreground px-3 py-1.5 text-xs font-medium text-background hover:opacity-90 transition-opacity"
          >
            <Plus className="h-3.5 w-3.5" /> New
          </Link>
        </header>
        <div className="px-4 py-6 md:px-10 md:py-8 flex-1 overflow-y-auto">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 border-t bg-background/95 backdrop-blur z-50 pb-safe">
        <div className="flex items-center justify-around h-16">
          {NAV.map(({ to, label, icon: Icon }) => {
            const active =
              to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
            return (
              <Link
                key={to}
                to={to}
                className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                  active
                    ? "text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[10px]">{label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
