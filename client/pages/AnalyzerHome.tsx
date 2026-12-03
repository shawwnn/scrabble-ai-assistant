import { ScanLine } from "lucide-react";

export default function AnalyzerHome() {
  return (
    <section className="rounded-2xl border border-border bg-card p-6 shadow-sm md:p-8">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary text-primary-foreground">
          <ScanLine className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">Scrabble Analyzer</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight md:text-3xl">A temporary home for what comes next</h2>
        </div>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-muted-foreground md:text-base">
        This page is a work in progress while the next part of the analyzer takes shape.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <article className="rounded-xl bg-muted/60 p-4">
          <h3 className="font-bold">Dashboard</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            A quick overview of recent games, useful actions, and performance summaries.
          </p>
        </article>
        <article className="rounded-xl bg-muted/60 p-4">
          <h3 className="font-bold">Practice Hub</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            A place for drills, challenges, and guided practice to improve Scrabble decisions.
          </p>
        </article>
        <article className="rounded-xl bg-muted/60 p-4">
          <h3 className="font-bold">Analysis History</h3>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            A record of saved positions, previous recommendations, and progress over time.
          </p>
        </article>
      </div>
      <p className="mt-6 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-4 text-sm font-semibold text-primary">
        Work in progress — this page is only a temporary placeholder for now.
      </p>
    </section>
  );
}
