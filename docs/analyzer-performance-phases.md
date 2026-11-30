# Analyzer Performance Phases

This document tracks analyzer optimization work in bounded phases. Each phase
is kept under 200 lines so implementation notes and follow-up work stay easy to
review.

## Phase 1 — bounded results and cheaper client updates

Status: implemented 2026-11-30.

### Problem addressed

Occupied-board searches were returning every legal move that used an existing
board tile, even though the request asked for five suggestions per word length.
Some reviewed positions produced more than 29,000 rendered rows and responses
larger than 20 MB before compression. Sorting also rebuilt grouped arrays by
copying the entire group for every move.

### Changes

- Kept the score-ranked requested suggestions per word length.
- Preserved bounded hook coverage with at most 20 extra hook moves per length.
- Kept the expanded request at a practical maximum of 100 moves per length.
- Replaced repeated array-spread grouping with in-place `push` operations.
- Replaced full sorting for the best move with a linear reduction.
- Memoized filtered, sorted, grouped, and ranked client results.
- Memoized the “show more” calculation.
- Closed the mobile results drawer after applying a move to the board.

### Expected impact

- Initial result payloads should drop from multi-megabyte raw responses to a
  small bounded result set.
- Sorting and selecting a move should no longer rebuild the result model when
  the analysis data and controls have not changed.
- Mobile selection should immediately return attention to the board.
- Hook coverage remains available, but it is no longer allowed to dominate
  network, memory, or DOM work.

### Verification

- TypeScript typecheck passes after implementation.
- Existing move-generation and sorting tests remain in place.
- The IRONE hook-coverage case still retains the expected `VIRID` move.
- Production timing has not yet been measured because the Vercel URL was not
  available in the task context.

## Phase 2 — production timing and large-list UX

Status: implemented 2026-11-30.

- Added `Server-Timing` metrics for OCR, dictionary loading, move generation,
  ranking, serialization, and total analyzer request time.
- Added `X-Analyzer-Response-Bytes` for production response-size checks.
- Added browser performance marks/measures for analyzer requests, result-model
  readiness, sorting, and move selection.
- Limited the DOM to 200 loaded rows per dictionary by default, with an explicit
  control to show the remaining loaded rows.
- Moved the mobile bottom drawer breakpoint from `xl` to `lg`, so tablets and
  small desktop layouts use normal document flow instead of a fixed sheet.
- Full localhost and Vercel warm/cold comparison remains pending because the
  production URL and deployment telemetry are not available in this context.

## Phase 3 — Vercel cold-start reduction

Status: planned, pending Phase 2 measurements.

- Determine how much latency comes from the serverless cold start versus the
  analyzer itself and the mobile network.
- If cold starts dominate, build a compact precompiled dictionary/trie asset or
  move analysis to a warm long-lived backend.
- Keep the filesystem-dependent dictionary engine on Node.js rather than an
  Edge function unless the engine is redesigned for Edge compatibility.
