# Direct-Manipulation Drag and Drop

## Status

Implementation and automated verification completed on 2026-12-04.

The feature is a direct-manipulation drag-and-drop interaction: the tile
follows the pointer during the gesture, valid drop targets are highlighted,
and an invalid release visibly returns the tile to its starting position.

## Preserved original contract

The original interaction was not removed or replaced:

- Desktop HTML5 `draggable`, `dragstart`, `dragover`, and `drop` handlers
  remain available as the fallback path.
- The existing board and rack drop callbacks still own state changes.
- The existing touch/pen pointer threshold and click suppression behavior are
  preserved through the shared hook.
- Board cells continue to identify themselves with `data-board-cell` and
  `data-board-key`; editable rack slots continue to identify themselves with
  `data-rack-tile-index`.
- Read-only analysis previews and saved/submitted game tiles do not gain edit
  handlers accidentally.

## Phase gates

### Gate 1 — interaction inventory and boundaries: passed

Reviewed the existing `usePointerDragDrop`, `ScrabbleBoard`, `RackTileRow`,
`useBoardEditor`, analyzer pages, and live-game surfaces before changing the
interaction contract.

The editable surfaces are:

- Manual analyzer board and rack.
- Analyzer results main board and rack.
- Gameplay-review/fixture board and rack.
- Ongoing-game pending tiles and active rack.
- Prototype game pending tiles and active rack.

The focused results pop-out remains read-only. On the main results board,
selected play tiles that originated from the rack remain editable while tiles
already present in the analyzed input position stay fixed. In ongoing games,
saved board tiles remain fixed; pending/loaded tiles and rack tiles remain
editable.

### Gate 2 — shared direct-manipulation engine: passed

`usePointerDragDrop` now supports mouse, touch, and pen pointer gestures. It
keeps a live `dragState` containing the tile preview, pointer position, and
current target. `DragOverlay` renders that preview above the page so the tile
visibly follows the pointer or finger.

The native browser drag path remains intact. When the custom pointer gesture
has crossed its movement threshold, the browser ghost is cancelled so the
custom overlay is the single visible drag representation.

### Gate 3 — target validation and recovery: passed

The board and rack provide the same target metadata to the shared engine.
Target validators reject occupied board cells and a full rack. The UI shows:

- Green target feedback for a valid board square or rack slot.
- Red target feedback for an occupied or otherwise invalid target.
- Red feedback when the pointer is outside a recognized drop zone.
- A no-commit snap-back animation after an invalid release or cancellation.

Valid drops continue through the existing state callbacks, including:

- rack → board;
- board → board;
- board → rack;
- rack → rack reordering.

### Gate 4 — screen integration: passed

The direct interaction is wired into the manual analyzer, results page,
fixture review, gameplay review, ongoing game, and prototype game. On results,
only selected rack-origin play tiles remain editable on the main board, while
the board-focus pop-out remains read-only.

### Gate 5 — automated verification: passed

- `pnpm typecheck` — passed.
- `pnpm test` with local-port permission — 21 files and 110 tests passed.
- `pnpm build` — client and server production bundles passed.
- `git diff --check` — passed.

The unprivileged test attempt could not bind the temporary Express test
servers (`listen EPERM`); rerunning with local-port access completed all 110
tests successfully.

## Human acceptance checklist

Before release, review the interaction in a real browser at mobile, tablet,
and desktop sizes:

1. Press and hold a rack tile; it follows the finger/mouse before release.
2. Move over an empty board square; the square becomes a valid target.
3. Move over an occupied square or full rack; the target becomes invalid.
4. Release outside the board and rack; no state changes and the tile returns.
5. Drag rack → board, board → board, board → rack, and rack → rack.
6. Click without moving; normal selection/click behavior still works.
7. Confirm the results pop-out is read-only, selected rack-origin play tiles
   remain draggable on the main board, and original analyzed-board tiles stay
   fixed.
8. Confirm saved/submitted ongoing-game tiles remain fixed while pending tiles
   and the active rack remain draggable.
9. Repeat with mouse, touch, and pen/stylus where available.

If any manual check fails, treat it as a follow-up phase rather than changing
the original drop callbacks without first updating this contract.
