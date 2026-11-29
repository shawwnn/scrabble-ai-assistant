import { Bell, Menu, ScanLine, Sparkles, X } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const analyzerNav = [
  { to: "/analyzer", label: "Home", end: true, enabled: false },
  { to: "/analyzer/upload", label: "Upload", end: false, enabled: false },
  { to: "/analyzer/fixtures", label: "Fixtures", end: false, enabled: true },
  { to: "/analyzer/gameplay", label: "Gameplay", end: false, enabled: true },
  { to: "/analyzer/manual", label: "Manual board", end: false, enabled: true },
  { to: "/analyzer/processing", label: "Processing", end: false, enabled: false },
  { to: "/analyzer/results", label: "Results", end: false, enabled: false },
  { to: "/analyzer/error", label: "Error (temp)", end: false, enabled: false },
];

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [compactNav, setCompactNav] = useState(false);
  const location = useLocation();
  const isFixtureLab = location.pathname === "/analyzer/fixtures";
  const isAnalyzer = location.pathname.startsWith("/analyzer");
  const isGame = location.pathname.startsWith("/games/");
  const title = isGame
    ? "Game board"
    : isAnalyzer
      ? "Analyzer"
      : "Scrabble AI";
  useEffect(() => {
    const media = window.matchMedia("(max-width: 1023px)");
    const update = () => setCompactNav(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return <div className="min-h-screen bg-background text-foreground">
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[min(16rem,calc(100vw-1rem))] flex-col bg-sidebar text-sidebar-foreground transition-transform ${isGame ? "xl:translate-x-0" : "lg:translate-x-0"} ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex h-20 items-center justify-between border-b border-sidebar-border px-7"><Link to="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20"><Sparkles className="h-4 w-4" /></span><span className="text-lg font-extrabold tracking-[.22em]">SCRABBLE</span></Link><button className="lg:hidden" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button></div>
      <nav className="flex-1 px-4 py-7" aria-label="Primary navigation">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label="Open analyzer navigation"
              className={`flex h-12 w-full items-center gap-3 rounded-xl border px-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar ${isAnalyzer ? "border-sidebar-primary bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20" : "border-sidebar-border bg-sidebar-accent text-sidebar-foreground/70 hover:border-sidebar-primary/60 hover:text-sidebar-primary"}`}
            >
              <ScanLine className="h-5 w-5" />
              <span className="text-sm font-semibold">Analyzer</span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side={compactNav ? "bottom" : "right"} align="start" className="w-64 max-w-[calc(100vw-1rem)] border-sidebar-border bg-sidebar p-1 text-sidebar-foreground">
            <DropdownMenuLabel className="px-3 py-2 text-xs uppercase tracking-[0.16em] text-sidebar-foreground/50">Analyzer</DropdownMenuLabel>
            {analyzerNav.map(({ to, label, end, enabled }) => enabled ? (
              <DropdownMenuItem key={to} asChild className="p-0 focus:bg-transparent focus:text-inherit">
                <NavLink to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex w-full items-center rounded-md px-3 py-2.5 text-sm font-medium ${isActive ? "bg-sidebar-accent text-sidebar-primary" : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"}`}>{label}</NavLink>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem key={to} disabled className="px-3 py-2.5 text-sm font-medium opacity-40">{label}</DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </nav>
      <div className="border-t border-sidebar-border p-5"><div className="flex items-center gap-3 rounded-xl bg-sidebar-accent p-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-primary/20 font-bold text-sidebar-primary">Q</div><div><p className="text-sm font-semibold">QwithU</p><p className="text-xs text-sidebar-foreground/50">Rating 1,420</p></div><span className="ml-auto h-2 w-2 rounded-full bg-emerald-400" /></div></div>
    </aside>
    {mobileOpen && <button className={`fixed inset-0 z-30 bg-black/30 ${isGame ? "xl:hidden" : "lg:hidden"}`} aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <div className={`${isGame ? "xl:pl-64" : "lg:pl-64"} min-w-0`}><header className={`sticky top-0 z-20 flex h-20 items-center justify-between border-b border-border/70 bg-background/90 px-5 backdrop-blur md:px-9 ${isGame ? "max-xl:hidden" : ""}`}><div className="flex items-center gap-3"><button className={isGame ? "hidden" : "lg:hidden"} onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></button><span className="text-sm font-semibold text-muted-foreground">{title}</span></div>{!isFixtureLab && <div className="flex items-center gap-3"><button className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Notifications"><Bell className="h-4 w-4" /></button><div className="hidden items-center gap-2 border-l border-border pl-3 text-sm sm:flex"><div className="grid h-8 w-8 place-items-center rounded-full bg-accent/20 font-bold text-accent-foreground">Q</div><span>QwithU</span></div></div>}</header><main className={`mx-auto w-full min-w-0 max-w-[1500px] ${isGame ? "p-0 sm:p-2 xl:p-9" : isAnalyzer ? "px-[8px] py-5 md:px-9 md:py-9" : "p-5 md:p-9"}`}><Outlet /></main></div>
  </div>;
}
