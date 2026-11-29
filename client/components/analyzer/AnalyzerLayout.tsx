import { ScanLine } from "lucide-react";
import { Link, Outlet } from "react-router-dom";

export default function AnalyzerLayout() {
  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-6 xl:max-w-[1400px]">
      <div className="flex flex-col gap-4 border-b border-border pb-5">
        <Link to="/analyzer" className="flex items-center gap-2.5 font-extrabold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <ScanLine className="h-4 w-4" />
          </span>
          Scrabble Analyzer
        </Link>
      </div>
      <Outlet />
    </div>
  );
}
