# Manual Board placement cycling

Manual Board now supports the same placement controls as ongoing games. Its
Analyze action opens results in place, allowing the selected word's placements
to be browsed directly above the board.

## Interaction

1. Build/load the board and enter the rack. The strip below `Manual board`
   says to Analyze and choose a word; there are no active arrows yet.
2. Tap Analyze. Existing warm-up, rack validation, loading treatment,
   and explicit dictionary-warning override still apply.
3. On success, results open in a compact, points-first drawer below 1024px or
   a wide right sheet with tables on desktop. Both views support dictionaries,
   sorting, filters, and Expand.
4. Select a word or an expanded placement. Results close and focus/scroll
   returns to the strip immediately above the board. It shows word, score,
   and `‹ position of total ›`. Board tiles and remaining rack stay in sync.
5. Previous/Next wrap within that word and dictionary using loaded placements.
   Results reopens the cached view to select another word.
6. Clear preview takes you back to the original board and full rack.
   Editing the source position starts a new draft. Run Analyze again for that
   draft.

The row stays 44px high across idle, loading, error, single-placement, and
multiple-placement states. It matches the board width on mobile and desktop.
The rack remains directly below the board on compact screens. Single-placement
words show `Only placement`; no arrows are offered. Failed placement loading
retains the selected preview and offers Retry in the same row.

## Implementation

- `PlacementCycler` shares `PlacementControls` with the ongoing-game
  `LastMoveIndicator`, preserving the established outlined chevrons and
  accessible Previous placement / Next placement names.
- `useManualAnalysis` owns the summary snapshot and selected preview. Preview
  rendering uses the summary and move while the editor keeps the source board
  and rack. Rack reordering keeps valid results available.
- `manualPreviewPosition` always rebuilds from the summary's board and the
  chosen move. It preserves blanks and prevents old preview tiles accumulating.
- `loadWordPlacements` and the shared cache serve both Expand and selection.
  The selected request uses `keepAlive` so it survives closing results.
  Arrow presses perform no analysis or placement requests.
- Loading a JSON/fixture position, clearing the board, editing the position,
  or unmounting prevents stale responses from becoming active. Clear board
  during a preview removes the source board tiles and keeps the full rack.
- The standalone Results route remains available to its existing callers.
  This extends the earlier ongoing-game-only feature to Manual Board.

## Original verification

Verified locally on `codex/manual-placement-cycling`:

- `pnpm typecheck` and `pnpm build` passed.
- 214 automated tests passed across 33 files using
  `pnpm vitest --run --exclude server/routes/ocr-validation.test.ts`.
  The three excluded OCR integration tests require a Gemini API key.
  New projection checks cover replacing previews, snapshot immutability,
  restoring blank rack tiles, and position identity changes.
- Chrome acceptance checks passed at 320px, 390px, 820px, and 1440px:
  Analyze gating, correct strip position, no page overflow, board/score/rack
  synchronization, blank tiles, both wrap directions, keyboard activation,
  cached word selection, Expand selection, clear preview, and rack edits.
  Arrow presses and reopening cached results made no additional requests;
  cycling did not move the board vertically.
- Browser checks also passed for late placement responses after a word switch,
  placement-load failure with preview preservation, edits during summary
  loading, dictionary-warning continuation, no legal moves, Clear board during
  a preview, and board-tile edit invalidation. No page exceptions occurred.

Browser checks used intercepted API fixtures to exercise deterministic UI
states. Server analysis, dictionary, and scoring behavior are covered by the
automated regression suite.

The [mobile action map](../mobile-board-action-map.md) records action IDs,
availability, nested flows, and return paths; the
[query lifecycle](../placement-query-lifecycle.md) records cache ownership.
