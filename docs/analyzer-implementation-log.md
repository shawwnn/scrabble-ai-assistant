# Scrabble AI Move Analyzer: implementation log

## Session: execute approved plan

### What was requested

Execute the approved Scrabble Analyzer plan (Phase 1: engine, then Phase 2: Gemini recognition and client page), and record each step in `docs/`.

### Steps taken

1. **Git state:** Branch `ai_main_33f23cf85eaf485ab322`, working tree clean at start, HEAD `02e6310`.
2. **Access:** Builder ACL denied reads of `server/lib/*.ts` at first. After you granted access, reads succeeded.
3. **Engine review:** The plan's engine files already exist: `server/lib/{board,dictionary,movegen,score,analyze}.ts`, `server/routes/analyze.ts`, `shared/{api,premiums,tiles}.ts`, and their tests. Reviewed each against plan steps 1 to 7.
4. **Supabase startup fix:** `server/db/supabase.ts` created its client at import time. Vite loads `server/index.ts` while loading `vite.config.ts`, so a missing `SUPABASE_URL` broke config loading and Vitest startup. Changed it to a lazy `getSupabase()` accessor. Updated the nine call sites in `server/routes/games.ts`.
5. **Word-list loading:** `server/index.ts` loaded CSW2024 and NWL2023 inside `createServer()`. That made the analyze route test fail when `NWL2023.txt` was absent. Removed the two startup calls. The route already loads lists on request and returns 503 when one is missing.

### Verification

- `npx tsc --noEmit`: exit 0.
- `npx vitest --run`: 8 files, 47 tests, all passing. The real-CSW2024 bingo test runs (not skipped).

### Coverage against plan step 7

Covered by existing tests: empty-board seven-tile bingo, seven-tile extension to a nine-letter bingo, vertical and horizontal bingo, perpendicular cross-word rejection, bingo score with the 50-point bonus, and fallback to a play of six or fewer tiles.

6. **Ranking (bingo-first):** The code ranked by score alone, which conflicted with plan step 5. You chose bingo-first. `compareMoves` in `server/lib/analyze.ts` now sorts bingos ahead of non-bingo moves before comparing scores. The test in `server/lib/moves.test.ts` was updated to expect the bingo.

### Verification after ranking change

- `npx tsc --noEmit`: exit 0.
- `npx vitest --run`: 8 files, 47 tests, all passing.

### Not done

- Phase 2 (Gemini recognition, upload endpoint, client `Analyze` page) has not started. It needs a server-side Gemini API key, which is not configured.
- The Vite dev server preview was not re-checked in a browser. Vitest loads the same Vite config without error.

## OCR validation fixtures

Three empty-board OCR contract fixtures were added in `server/routes/ocr-validation.test.ts`. They verify zero occupied tiles, exact seven-letter rack extraction with order and duplicates preserved, and move analysis through the real CSW2024 dictionary.

Two cases match the expected top move (`FAZES` and `JUD`). For `YGSVEZO`, the expected `GYVES` is a valid word, but the current CSW2024 analyzer ranks `ZYGOSE` higher. A dictionary-version explanation is possible but unproven. This is recorded as a positive two-of-three move-validation signal, not as a full three-case pass. The fixtures do not hardcode the production analyzer's result.

## Session: mobile analyzer UX and results controls

### Scope

This release consolidates the mobile analyzer workflow and removes the interaction conflicts caused by the former fixed results drawer.

### Changes implemented

1. **Responsive results layout:** Results remain in normal document flow on mobile, so the page can scroll naturally and board controls are not covered by a fixed sheet.
2. **Board focus control:** A mobile-only `Board` button appears only after the board leaves the viewport. It opens the existing board in a focused overlay, locks background scrolling, and can be dismissed with `Minimize`, the backdrop, or Escape. Selecting a result row also opens this board overlay when the board is not visible.
3. **Clear action:** The external action label is shortened from `Clear board` to `Clear`. The board-focus overlay contains only the `Minimize` action.
4. **Manual-board CTA hierarchy:** `Load fixture` is expanded by default, visually promoted, and ordered before Hotkeys, Quick place, and Paste JSON. Those other controls remain available as secondary collapsibles with quieter styling.
5. **Used-tile layout:** Used-tile chips use a fixed square size and no horizontal padding, preventing variable-width chips and score text from overlapping on narrow result tables.
6. **Independent result filtering:** The button is labeled `Filter`. The filter accepts a letter, a target square, or both:
   - letter only: matches moves containing that letter;
   - target only: matches moves covering that square;
   - both: matches a move placing that letter on that square.

### Verification

- `pnpm typecheck`: passed.
- `pnpm build:client`: passed.
- Suggestion filtering tests: passed, including letter-only and target-only cases.
- The full Vitest run completed 76 passing tests and 4 skipped tests; the existing HTTP suite remains blocked in this restricted environment because binding a localhost socket returns `EPERM`.

## Session: restore manual-board input hierarchy

### Scope

The Manual Analyzer CTA hierarchy was corrected after the mobile polish pass promoted the reviewed-fixture picker above the intended JSON entry flow.

### Changes implemented

1. **Paste JSON is primary:** The existing collapsed **Paste JSON** control is ordered first and visually promoted on Manual Analyzer. It remains collapsed until the user opens it.
2. **Fixture loading is secondary:** The reviewed-fixture picker is collapsed by default and keeps its existing review guard and loading behavior.
3. **PWA-friendly reload:** Manual Analyzer now exposes a dedicated **Refresh app** button that performs a full page reload without requiring the mobile browser/PWA navigation bar.

4. **Results-to-editor handoff:** Results now exposes **Edit position**. It restores the analyzed board and rack in Manual Analyzer, clears stale recommendations, and returns the user to the existing editing controls rather than duplicating them on the results screen.
5. **Refresh feedback:** The **Refresh app** button reuses the existing bordered spinner animation, disables duplicate taps, and displays **Refreshing…** for a short paintable interval before reloading the page.

### Verification

The change is documented here and in `docs/README.MD`; release verification is recorded with the commit that contains the implementation.

## Session: grouped analyzer summaries and lazy placement details

### Scope

Option 1 was selected: a stateless summary response plus a stateless
placement-detail request. The hypothetical word "joins" was treated as an
example of repeated placements, not as a new domain concept.

### Implementation units

1. Added the PRD and created the dedicated local branch
   `feat/grouped-analysis-summary-detail`.
2. Added shared summary, filter, and placement-detail contracts.
3. Grouped generated moves by dictionary and complete word, kept one best move
   per group, and limited the initial groups to 10 per dictionary.
4. Added `POST /api/analyze/placements`, which returns all placements for one
   selected word without ranks.
5. Replaced the shared flat suggestion table with parent word groups and a
   lazy child placement table.
6. Applied active-level sorting, score filtering, letter filtering, and
   coordinate filtering to the shared analyzer and game-analysis callers.
7. Preserved board preview callbacks, dictionary badges, warning behavior, and
   screenshot board/rack state for later detail requests.

### Verification — 2026-12-04

- Full Vitest suite: 22 files, 118 tests passed.
- Grouped helper tests: 3 tests passed, including blank-aware placement keys.
- `pnpm typecheck`: passed.
- `pnpm build`: passed for client and server bundles.
- Local browser check: one row per word, 10-group dictionary limits, lazy
  detail expansion, unranked child rows, active-level controls, and collapse.
- Reviewed-fixture measurement: the largest legacy-style case was 175 rows and
  about 94 KB; the grouped summary was 10 rows and about 14 KB.
- Actual API verification: `sinuose` returned 10 groups and 26.8 KB; its
  `UNSONSIE` detail returned 4 placements and 2.6 KB without rank fields.
- Automated responsive verification passed at 390x844, 768x1024, and 1440x900:
  no page overflow, 20 parent rows, 15 child rows, and working collapse.

### Remaining work

All planned implementation and verification phases are complete. The branch
remains local and uncommitted for review; no remote branch was created.
