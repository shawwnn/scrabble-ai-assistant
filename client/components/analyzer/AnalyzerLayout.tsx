import { ScanLine } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

const analyzerNav = [
  { to: "/analyzer", label: "Home", end: true },
  { to: "/analyzer/upload", label: "Upload", end: false },
  { to: "/analyzer/fixtures", label: "Fixtures", end: false },
  { to: "/analyzer/manual", label: "Manual board", end: false },
  { to: "/analyzer/processing", label: "Processing", end: false },
  { to: "/analyzer/results", label: "Results", end: false },
  { to: "/analyzer/error", label: "Error (temp)", end: false },
];

export default function AnalyzerLayout() {
  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-6">
      <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
        <Link to="/analyzer" className="flex items-center gap-2.5 font-extrabold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <ScanLine className="h-4 w-4" />
          </span>
          Scrabble Analyzer
        </Link>
        <nav aria-label="Analyzer steps" className="flex gap-1 overflow-x-auto">
            {analyzerNav.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
      </div>
      <Outlet />
    </div>
  );
}
