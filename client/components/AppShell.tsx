import { Menu, RefreshCw, Sparkles, X } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import AuthButton from "@/components/auth/AuthButton";
import { useAuth } from "@/auth/AuthProvider";

const analyzerNav = [
  { to: "/analyzer/manual", label: "Manual board", end: false },
  { to: "/analyzer/references", label: "Reference Games", end: false },
  { to: "/analyzer/fixtures", label: "Fixtures", end: false },
];

const privateNav = [
  { to: "/games", label: "Ongoing Games", end: true },
  { to: "/games/new", label: "New Game", end: true },
  { to: "/history", label: "Game History", end: true },
];

function getPageTitle(pathname: string): string {
  if (pathname === "/analyzer") return "Dashboard / Practice Hub / Analysis History";
  if (pathname === "/analyzer/manual") return "Manual board";
  if (pathname === "/analyzer/references") return "Reference Games";
  if (pathname === "/analyzer/fixtures") return "Fixtures";
  if (pathname === "/analyzer/upload") return "Upload screenshot";
  if (pathname === "/analyzer/processing") return "Processing";
  if (pathname === "/analyzer/results") return "Analysis results";
  if (pathname === "/analyzer/error") return "Analysis error";
  if (pathname === "/games/new") return "New game";
  if (pathname.startsWith("/games/")) return "Ongoing game";
  if (pathname.startsWith("/history")) return "Game history";
  if (pathname === "/settings") return "Settings";
  return "Scrabble Analyzer";
}

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const isAnalyzer = location.pathname.startsWith("/analyzer");
  const isGame = location.pathname.startsWith("/games/");
  const isManualAnalyzer = location.pathname === "/analyzer/manual";
  const mobileBreakpoint = isGame ? "xl:hidden" : "lg:hidden";
  const pageTitle = getPageTitle(location.pathname);

  function refreshApp(): void {
    setRefreshing(true);
    window.setTimeout(() => window.location.reload(), 180);
  }

  useEffect(() => {
    document.title = `${pageTitle} | Scrabble Analyzer`;
  }, [pageTitle]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside
        aria-label="Sidebar navigation"
        className={`fixed inset-y-0 left-0 z-40 flex w-[min(16rem,calc(100vw-1rem))] flex-col bg-sidebar text-sidebar-foreground transition-transform ${isGame ? "xl:translate-x-0" : "lg:translate-x-0"} ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="flex h-20 items-center justify-between border-b border-sidebar-border px-7">
          <Link
            to="/analyzer"
            className="flex items-center gap-3"
            onClick={() => setMobileOpen(false)}
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="text-lg font-extrabold tracking-[.22em]">
              SCRABBLE
            </span>
          </Link>
          <button
            type="button"
            aria-label="Close navigation"
            className={mobileBreakpoint}
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex-1 px-4 py-7" aria-label="Primary navigation">
          <div className="space-y-2">
            {analyzerNav.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex h-12 w-full items-center rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar ${isActive ? "border-sidebar-primary bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20" : "border-sidebar-border bg-sidebar-accent text-sidebar-foreground/70 hover:border-sidebar-primary/60 hover:text-sidebar-primary"}`
                }
              >
                {label}
              </NavLink>
            ))}
            {user && (
              <div className="mt-6 space-y-2 border-t border-sidebar-border pt-6">
                {privateNav.map(({ to, label, end }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={end}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex h-12 w-full items-center rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar ${isActive ? "border-sidebar-primary bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20" : "border-sidebar-border bg-sidebar-accent text-sidebar-foreground/70 hover:border-sidebar-primary/60 hover:text-sidebar-primary"}`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>
        </nav>
        <div className="border-t border-sidebar-border p-5">
          <AuthButton />
        </div>
      </aside>
      {mobileOpen && (
        <button
          className={`fixed inset-0 z-30 bg-black/30 ${isGame ? "xl:hidden" : "lg:hidden"}`}
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <div className={`${isGame ? "xl:pl-64" : "lg:pl-64"} min-w-0`}>
        <main
          className={`mx-auto w-full min-w-0 max-w-[1500px] ${isGame ? "p-0 sm:p-2 xl:p-9" : isAnalyzer ? "px-[8px] py-5 md:px-9 md:py-9" : "p-5 md:p-9"}`}
        >
          <header className="mb-6 flex items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-muted-foreground shadow-sm hover:bg-muted hover:text-foreground ${mobileBreakpoint}`}
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="min-w-0 text-2xl font-extrabold tracking-tight">{pageTitle}</h1>
            {isManualAnalyzer && (
              <button
                type="button"
                onClick={refreshApp}
                disabled={refreshing}
                aria-busy={refreshing}
                aria-label="Refresh app"
                title="Refresh app"
                className={`ml-auto inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold shadow-sm disabled:cursor-wait ${refreshing ? "border border-primary bg-primary text-primary-foreground shadow-primary/20" : "border border-border bg-background text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-primary"}`}
              >
                {refreshing ? (
                  <span
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
                  />
                ) : (
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                )}
                <span className="hidden sm:inline">
                  {refreshing ? "Refreshing…" : "Refresh app"}
                </span>
              </button>
            )}
          </header>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
