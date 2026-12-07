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

## Phase 2B — Analyze-capable dictionary warm-up

Status: implemented 2026-12-07 on `codex/analyzer-dictionary-warmup`.

### Problem addressed

The first Analyze request can pay the cost of reading and parsing one or both
dictionary files. On a mobile board page, that startup work is visible as part
of the request that eventually displays analysis results.

### Changes

- Added `GET /api/analyzer/warm` to load complete configured dictionaries
  without running move generation or sending dictionary contents to the client.
- Reused the existing server-side `loadDictionary` cache.
- Added a small client warm-up request cache and `useAnalyzerWarmup` hook.
- Enabled warm-up only on Game Analysis, Manual Analyzer, and Results
  Reanalyze surfaces where an Analyze action is available and a rack exists.
- Made the Analyze request wait for an in-flight warm-up, while falling back to
  normal analysis if warm-up fails.
- Added `Server-Timing` coverage and route tests for readiness and invalid input.

### Observed production timing

A 2026-12-07 production spot check for a small board position reported:

- cold `CSW2024` dictionary load: about 1.78 seconds;
- `CSW2024` move generation: about 0.55 seconds;
- cold request server total: about 2.33 seconds;
- a later two-dictionary request reused `CSW2024` and loaded `NWL2023` in about
  0.92 seconds.

These measurements show that warm-up is a targeted latency optimization, not
proof that every `Load failed` event is caused by dictionary loading. Serverless
instance replacement and mobile/network failures remain possible.

### Constraints

- The cache is per warm Node/Vercel instance and is not guaranteed across cold
  starts, deployments, or scale-out.
- The browser service worker does not cache `/api/` requests.
- A future persistent worker or precompiled trie phase is required if the
  product needs guaranteed cross-request warm state.

## Phase 3 — Vercel cold-start reduction

Status: planned, pending Phase 2 measurements.

- Determine how much latency comes from the serverless cold start versus the
  analyzer itself and the mobile network.
- If cold starts dominate, build a compact precompiled dictionary/trie asset or
  move analysis to a warm long-lived backend.
- Keep the filesystem-dependent dictionary engine on Node.js rather than an
  Edge function unless the engine is redesigned for Edge compatibility.

## Phase 2A — grouped summaries and lazy placement details

Status: implemented 2026-12-04 on `feat/grouped-analysis-summary-detail`.

### Problem addressed

The bounded move list still repeated the same word for different coordinates
and directions. A user who wanted every placement paid for all of them in the
initial response and DOM.

### Changes

- Grouped generated moves by dictionary and complete word.
- Returned the top 10 word groups per dictionary with one best placement each.
- Added placement counts without returning every placement in the summary.
- Added `POST /api/analyze/placements` for one selected word.
- Reused the OCR board and rack for screenshot-result detail requests.
- Kept child placement rows unranked and loaded them only on expansion.

### Verification

- Full Vitest suite: 22 files and 118 tests passed on 2026-12-04.
- `pnpm typecheck` passed.
- `pnpm build` passed for client and server bundles.
- Local browser check showed one row per word, 10-group limits, one lazy
  detail table, active-level controls, and collapse behavior.
- Actual local API checks returned 10 summary groups for reviewed fixtures;
  `sinuose` returned 26.8 KB and 16,915 total placements.
- A selected `UNSONSIE` detail response returned 4 placements in 2.6 KB with
  no rank field.
- Headless Chrome verification passed at 390x844, 768x1024, and 1440x900.
  Each viewport had no page overflow, 20 initial parent rows, active placement
  sorting after expansion, and no child rank column.

## Phase 4 — mobile-first rack presentation

Status: implemented 2026-12-03.

Roadmap alignment: Phase 9 — MVP Polish.

### Problem addressed

The current manual analyzer represents the rack primarily as a text input with
small secondary tile buttons. The target experience is the supplied physical
Scrabble rack reference: one compact, readable row of up to seven cream tiles
with dark letters, point values, gold edging, and a light lower shadow. The
layout must work on an iPhone 17 Pro in portrait without forcing page-level
horizontal scrolling, while remaining compact on desktop.

Only the bottom rack in the supplied image is a visual reference. The board
shown above it is out of scope for this phase; no board layout, premium-square
styling, or board-tile redesign is implied.

### Implementation

- Added a shared seven-slot `RackTileRow` with cream tile faces, gold edging,
  point values, empty slots, selected/dragged states, and accessible labels.
- Applied the shared rack presentation to manual analysis, fixture review,
  gameplay reference, and analysis result views.
- Centralized rack normalization and added keyboard, desktop drag/drop, and
  touch reorder behavior without changing the analyzer payload.
- Widened the manual analyzer rack column at the large breakpoint so desktop
  tiles remain readable instead of compressing to the old narrow sidebar size.
- Kept the board UI and server/data contracts unchanged.

### Scope

- Make the visible rack row the primary representation of the current rack.
- Keep the existing normalized rack behavior: `A-Z` and `?` only, maximum seven
  tiles, uppercase display, and blank tiles worth zero points.
- Preserve tap selection, touch/drag reorder, keyboard access, and the existing
  analyzer request payload.
- Define responsive sizing and spacing for the exact iPhone 17 Pro portrait
  viewport when available, with additional checks at 375px, 390px, and 430px.
- Keep desktop tiles centered and visually close to the reference proportions
  rather than stretching across the page.
- Avoid a server endpoint, database migration, or persisted-data change.

### Acceptance criteria

- Seven tiles render in one row at the primary iPhone portrait target with no
  clipping, wrapping, or page-level horizontal overflow.
- Tile styling matches the reference direction: cream face, muted gold border,
  dark bold letter, bottom-right point value, and a restrained lower shadow.
- Empty, selected, dragged, blank, disabled, and focused states are distinct
  and accessible.
- Add, remove, replace, reorder, duplicate letters, and `?` all behave exactly
  as they do before the visual change.
- Desktop, tablet, and mobile layouts preserve the same rack semantics.

### Verification matrix

| State or action | Mobile | Desktop | Expected result |
| --- | --- | --- | --- |
| Empty rack | ✓ | ✓ | Stable empty structure; no phantom letters |
| 1, 7, and mixed-value tiles | ✓ | ✓ | Correct row sizing, values, and contrast |
| Blank tile (`?`) | ✓ | ✓ | Visible blank treatment; value is `0` |
| Select and focus | ✓ | ✓ | Clear non-color-only state; accessible name present |
| Touch/drag reorder | ✓ | ✓ | Order changes without accidental navigation |
| Add/remove/replace | ✓ | ✓ | Rack caps at seven and stays normalized |
| Narrow width + keyboard open | ✓ | N/A | No page-level horizontal scroll or clipped controls |
| Analyze after edits | ✓ | ✓ | Existing normalized rack payload is unchanged |

### Test plan

1. Maintain focused rack contract tests for normalization, seven-tile capping,
   blank tiles, and reorder behavior.
2. Run the existing typecheck and Vitest suite.
3. Run a responsive browser pass at the iPhone 17 Pro portrait profile and at
   375px, 390px, 430px, tablet, and desktop widths.
4. Check keyboard traversal, focus visibility, accessible labels, and the
   on-screen keyboard state on mobile.
5. Confirm no horizontal overflow and no regression in the analyzer request
   payload after editing the rack.

### Completed verification — 2026-12-03

- `pnpm typecheck` passed.
- Full `pnpm test` passed: 21 test files, 110 tests.
- `pnpm build` passed for both client and server bundles.
- Browser checks passed at 375px, 390px, 402px, 430px, 768px, 1024px, and
  1440px viewport widths with no page-level horizontal overflow.
- Verified empty, one-tile, seven-tile, blank-tile, invalid-input, selected,
  and keyboard-reordered states.
