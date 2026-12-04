# Analyzer Results Drag-and-Drop Boundary Plan

## Status

Implemented and verified 2026-12-04.

The analyzer results page currently merges the original analyzed board and the
selected play into one editor board. That loses tile provenance and allows
every occupied board tile to receive drag handlers. The fix must preserve the
distinction between fixed tiles already present in the position and tiles
introduced by the selected play.

## Requirement

On `/analyzer/results`:

- Tiles from the analyzed input board remain fixed and cannot be dragged,
  moved, or returned to the rack.
- Tiles introduced by the selected recommendation are rack-origin play tiles
  and may be dragged to another legal board square or back to the rack.
- Tiles currently displayed in the rack remain draggable and reorderable.
- Selecting a different recommendation continues to replace the displayed
  play and leftover rack.
- The focused/mobile board pop-out remains read-only.
- Existing manual analyzer, fixture-review, gameplay-review, and live-game
  drag behavior must not change.

## Scope and affected surfaces

Primary files:

- `client/pages/AnalyzerResults.tsx`
- `client/components/ScrabbleBoard.tsx`
- `client/hooks/useBoardEditor.ts`
- `client/hooks/usePointerDragDrop.ts`

Likely test coverage:

- `client/components/ScrabbleBoard` tests, if present or added.
- `client/hooks/useBoardEditor` tests, if present or added.
- A focused results-page interaction test or a pure provenance/dragability
  helper test.

No backend, API, database, dictionary, or scoring changes are expected.

## Phases and gates

### Phase 1 — Define the tile provenance contract

Identify a representation that keeps original board tiles separate from
selected-play tiles. Prefer the existing board/pending/preview concepts where
they can express the requirement without duplicating editor state.

The representation must answer, for every occupied results-board coordinate:

1. Is this tile part of the submitted/analyzed position?
2. Is this tile introduced by the selected play?
3. Should this tile receive pointer and native drag handlers?

Gate: passed. `buildAnalyzerResultsBoard` preserves the original board and
returns the selected-play coordinates as the editable set, including blank
tiles.

### Phase 2 — Enforce the results-page interaction boundary

Update the results-page wiring and board rendering so only rack-origin play
tiles receive drag callbacks. Fixed analyzed-board tiles must remain visible,
but must not start pointer drags or native HTML5 drags.

Keep the existing rack interactions and the existing valid-drop checks. A
results-page drag must still support:

- selected play tile → empty legal board square;
- selected play tile → rack slot;
- current rack tile → empty legal board square;
- current rack tile → rack reorder.

Reject attempts to move a fixed analyzed-board tile without changing state.

Gate: passed. `ScrabbleBoard` accepts an editability predicate, and the
results page only enables board drag handlers for selected-play coordinates.
The editor also rejects fixed-board sources and occupied targets in state
handlers, covering native-drop and stale-source paths.

### Phase 3 — Protect state transitions and recommendation refresh

Verify that moving an editable play tile updates the editor state correctly,
while fixed tiles remain in their original coordinates. Verify that selecting
another recommendation reloads the correct board/play/rack projection and
clears stale drag state.

Ensure `editPosition` and `reanalyzeRack` serialize the intended current
position and do not accidentally treat fixed tiles as rack tiles.

Gate: passed. `useBoardEditor.load` resets provenance and drag state whenever a
recommendation is selected or a new position is loaded. Editing and
reanalysis continue to serialize the current editor board and rack.

### Phase 4 — Automated and browser verification

Add or update focused tests for:

- fixed analyzed-board tile is not draggable;
- selected rack-origin play tile is draggable;
- current rack tile remains draggable and reorderable;
- editable play tile can return to the rack;
- fixed tile cannot be returned to the rack;
- selecting a new result restores the correct projection;
- focused board remains read-only.

Run the repository checks proportionate to the change:

```text
pnpm typecheck
pnpm test
pnpm build
git diff --check
```

Complete a manual browser pass at mobile and desktop sizes using mouse and
touch input. Confirm that the fixed board tiles never show drag feedback and
that rack-origin tiles retain the existing overlay, target highlighting, and
invalid-drop return behavior.

Gate: automated checks passed. Browser acceptance remains the final manual
follow-up for the environments where mouse and touch interaction can be
exercised.

Verification completed:

- `pnpm typecheck` — passed.
- `pnpm test` with local-port access — 23 files and 120 tests passed.
- `pnpm build` — client and server production bundles passed.
- `git diff --check` — passed.

## Acceptance checklist

1. Load analysis results with at least one existing board tile and a selected
   recommendation.
2. Attempt to drag an existing board tile; no overlay, movement, or rack
   mutation occurs.
3. Drag a selected-play tile to an empty legal square; it moves successfully.
4. Drag a selected-play tile to a rack slot; it returns to the rack.
5. Drag a current rack tile to the board and reorder rack tiles normally.
6. Select another recommendation; the board and leftover rack refresh without
   stale drag state.
7. Open the focused board; all board and rack editing remains disabled there.
8. Confirm manual analyzer and live-game drag behavior is unchanged.

## Boundary

Do not broaden this fix into a general drag-and-drop redesign. Do not change
the analyzer API, move generation, scoring, dictionary behavior, or the
direct-manipulation overlay except where required to enforce tile provenance.

The existing `feature/direct-manipulation-drag-drop` branch is the related
feature branch. This plan does not assume a separate fix branch exists; the
implementation should be based on the current `main` state unless a dedicated
fix branch is created before coding.
