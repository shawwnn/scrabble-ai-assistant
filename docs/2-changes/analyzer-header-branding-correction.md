# Analyzer Header and Branding Correction

**Date:** 2026-12-03  
**Status:** Deployed to production with `main` revision `e3bbdbc`

## What changed

The analyzer shell now keeps the hamburger menu and the active page title in
the same flex row. The title is route-aware, so the shared header identifies
Manual board, Reference Games, Fixtures, Results, and the surrounding game
pages without repeating page-specific headings.

The repeated **Scrabble Analyzer** logo-and-name block was removed from the
analyzer layout because it appeared redundantly above every analyzer page.
The sidebar brand link and the root route now open a separate analyzer home
page instead.

## Temporary analyzer home

The new `/analyzer` page is intentionally a work-in-progress placeholder. It
describes three possible future directions while the product decision remains
open:

- **Dashboard:** recent games, quick actions, and performance summaries.
- **Practice Hub:** drills, challenges, and guided Scrabble practice.
- **Analysis History:** saved positions, recommendations, and progress over
  time.

The page explicitly states that these are temporary placeholders and does not
introduce unfinished functionality.

## Implementation scope

- `client/components/AppShell.tsx` owns the route-aware title and menu row.
- `client/components/analyzer/AnalyzerLayout.tsx` no longer renders the
  repeated analyzer branding.
- `client/pages/AnalyzerHome.tsx` contains the temporary overview content.
- `client/App.tsx` routes `/` and `/analyzer` to the temporary overview.
- Duplicate page-level headings were removed where the shared header now
  supplies the page title.

No API, database, authentication, analyzer-engine, or navigation destination
was added or changed beyond the root landing destination.

## Verification

- `pnpm typecheck`
- `pnpm test` — 98 tests passed
- `pnpm build`
- Browser verification of Manual board, Reference Games, and the temporary
  analyzer home page

## Deployment note

This repository deploys through Vercel from `main`. Revision `e3bbdbc` was
pushed to `origin/main`, and Vercel rebuilt the SPA and API using the existing
`vercel.json` configuration. Production verification confirmed both
`/analyzer` and `/analyzer/manual` return successfully and render the updated
shell.
