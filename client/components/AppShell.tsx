import { Bell, Menu, Sparkles, X } from "lucide-react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import AuthButton from "@/components/auth/AuthButton";

const analyzerNav = [
  { to: "/analyzer/manual", label: "Manual board", end: false },
  { to: "/analyzer/gameplay", label: "Gameplay", end: false },
  { to: "/analyzer/fixtures", label: "Fixtures", end: false },
];

export default function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const isFixtureLab = location.pathname === "/analyzer/fixtures";
  const isAnalyzer = location.pathname.startsWith("/analyzer");
  const isGame = location.pathname.startsWith("/games/");
  const title = isGame
    ? "Game board"
    : isAnalyzer
      ? "Analyzer"
      : "Scrabble AI";
  return <div className="min-h-screen bg-background text-foreground">
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[min(16rem,calc(100vw-1rem))] flex-col bg-sidebar text-sidebar-foreground transition-transform ${isGame ? "xl:translate-x-0" : "lg:translate-x-0"} ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex h-20 items-center justify-between border-b border-sidebar-border px-7"><Link to="/" className="flex items-center gap-3" onClick={() => setMobileOpen(false)}><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20"><Sparkles className="h-4 w-4" /></span><span className="text-lg font-extrabold tracking-[.22em]">SCRABBLE</span></Link><button className="lg:hidden" onClick={() => setMobileOpen(false)}><X className="h-5 w-5" /></button></div>
      <nav className="flex-1 px-4 py-7" aria-label="Primary navigation">
        <div className="space-y-2">
          {analyzerNav.map(({ to, label, end }) => <NavLink key={to} to={to} end={end} onClick={() => setMobileOpen(false)} className={({ isActive }) => `flex h-12 w-full items-center rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar ${isActive ? "border-sidebar-primary bg-sidebar-primary text-sidebar-primary-foreground shadow-lg shadow-sidebar-primary/20" : "border-sidebar-border bg-sidebar-accent text-sidebar-foreground/70 hover:border-sidebar-primary/60 hover:text-sidebar-primary"}`}>{label}</NavLink>)}
        </div>
      </nav>
      <div className="border-t border-sidebar-border p-5"><div className="flex items-center gap-3 rounded-xl bg-sidebar-accent p-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-primary/20 font-bold text-sidebar-primary">Q</div><div><p className="text-sm font-semibold">QwithU</p><p className="text-xs text-sidebar-foreground/50">Rating 1,420</p></div><span className="ml-auto h-2 w-2 rounded-full bg-emerald-400" /></div></div>
    </aside>
    {mobileOpen && <button className={`fixed inset-0 z-30 bg-black/30 ${isGame ? "xl:hidden" : "lg:hidden"}`} aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
    <div className={`${isGame ? "xl:pl-64" : "lg:pl-64"} min-w-0`}><header className={`sticky top-0 z-20 flex h-20 items-center justify-between border-b border-border/70 bg-background/90 px-5 backdrop-blur md:px-9 ${isGame ? "max-xl:hidden" : ""}`}><div className="flex items-center gap-3"><button className={isGame ? "hidden" : "lg:hidden"} onClick={() => setMobileOpen(true)}><Menu className="h-5 w-5" /></button><span className="text-sm font-semibold text-muted-foreground">{title}</span></div>{!isFixtureLab && <div className="flex items-center gap-3"><button className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground" aria-label="Notifications"><Bell className="h-4 w-4" /></button><div className="border-l border-border pl-3"><AuthButton /></div></div>}</header><main className={`mx-auto w-full min-w-0 max-w-[1500px] ${isGame ? "p-0 sm:p-2 xl:p-9" : isAnalyzer ? "px-[8px] py-5 md:px-9 md:py-9" : "p-5 md:p-9"}`}><Outlet /></main></div>
  </div>;
}
