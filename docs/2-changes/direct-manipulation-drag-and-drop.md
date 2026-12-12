# Direct-Manipulation Drag and Drop

## Status

On hold — undecided; implementation deferred while other features are
prioritized.

This document supersedes the 2026-12-04 contract. Direct manipulation is the
primary tile interaction on mobile and desktop, with tap placement as the
secondary fallback. This is a product and interaction specification; it does
not claim that the current code already matches every rule below.

## Interaction hierarchy

### Primary: direct manipulation

The user presses and holds an editable tile from the rack or board, then moves
it with a finger, mouse, or pen. A tile from a previous committed move is
never an editable drag source.

1. Pointer down records the tile and its original position.
2. A small movement threshold distinguishes a drag from a tap.
3. After the threshold, a floating tile preview follows the pointer.
4. The preview is exactly 10% larger than the rendered source tile (`1.10x`).
5. The enlargement is an active-drag animation only. It is not shown on an
   ordinary tap, after release, or while the tile is stationary.
6. Releasing on an available empty board coordinate commits the placement.
7. Releasing on an available rack position performs the supported rack move or
   board-to-rack return.
8. Releasing on an occupied, unavailable, or unrecognized surface makes no
   state change and returns the preview to its source position.

The preview preserves the tile's letter, points, blank state, and source
identity throughout the gesture. The source tile remains logically owned by
its original location until a valid release commits the move.

The source boundary is explicit:

- current rack tiles may be dragged to an available board coordinate;
- tiles placed by the current editable move may be dragged to another
  available coordinate or back to the rack;
- tiles inherited from previous moves, saved board state, analysis input, or a
  read-only preview remain fixed and never start a drag candidate;
- empty board cells and fixed board tiles do not initiate direct manipulation.

### Secondary: tap placement

The interaction uses a candidate state so the system can distinguish a tap
from a drag deterministically:

1. On pointer down, only an editable tile creates a drag candidate. No board
   or rack state changes yet.
2. If the pointer is released before the movement threshold, the candidate is
   discarded and the normal tap action runs.
3. If movement crosses the threshold, the candidate becomes an active drag.
   The page prevents the follow-up click, shows the 1.10x preview, and direct
   manipulation owns the rest of the gesture.
4. On pointer up, only a valid destination commits. Otherwise the candidate
   returns without a state change.

For a non-editable tile, empty cell, or other surface there is no drag
candidate at all. The system therefore cannot confuse that gesture with a
tile drag; it remains a normal page, board, or pull-to-refresh gesture.

If the pointer is released before the drag threshold, the normal tap flow is:

- tap a rack tile, then tap an empty board square to place it;
- tap an editable board tile to select/remove it according to the page flow;
- tap a board square while a letter is selected to place that letter.

Tap remains the recovery path for users who do not want to drag and for
assistive or keyboard input. It is also available after a cancelled or invalid
drag.

### Target feedback rule

Do not show green/red target highlighting or target outlines for board squares
or rack positions. Target validation remains internal and must reject occupied
or unavailable destinations, but the user learns the outcome from release:

- valid release: commit and remove the floating preview;
- invalid release or cancellation: no commit and snap the preview back.

The floating 10%-larger tile is the only drag-specific visual feedback required
by this contract.

## Gesture ownership and native mobile behavior

Direct manipulation owns a gesture when it starts on an editable draggable
tile. This includes a rack-to-board placement of a new tile and a move of an
editable board tile. Once the movement threshold is crossed, pull-to-refresh,
page scrolling, drawer dragging, and native HTML5 drag visuals must not take
over that gesture.

Ordinary page gestures remain available when the gesture does not start on an
editable tile:

- an empty board square or fixed previous-move tile may still participate in
  normal board behavior, but neither can start direct manipulation;
- the Manual Board upper-half pull-to-refresh gesture may still start at the
  top of the page from a non-tile surface;
- drawers, sheets, inputs, navigation, and their handles retain their own
  gestures.

For Manual Board, a downward gesture beginning on a rack tile or editable
board tile must never trigger pull-to-refresh, even when it begins in the upper
50% of the screen. A rack-to-board drag has priority for its entire gesture,
including when the pointer crosses the refresh start zone.

Arbitration must use source identity rather than viewport position alone. A
coarse pointer is not itself a reason to hand a draggable tile to
pull-to-refresh; the source tile decides ownership. Pull-to-refresh should be
reserved for explicitly non-tile surfaces so a fixed board tile is not
mistaken for a draggable tile or a refresh handle.

## Why touch dragging was explicitly disabled

Touch dragging was not deleted accidentally. The current branch added an
input-mode guard in commit `feb3b0a` (`Fix mobile tile bag and touch
selection`):

- `ScrabbleBoard` and `RackTileRow` disable direct manipulation when
  `(pointer: coarse)` is reported;
- `usePointerDragDrop` rejects `pointerType === "touch"`;
- mobile therefore uses tap-to-select instead of real drag-and-drop.

The change made touch tile selection and the mobile tile-bag flow more
predictable, and avoided direct dragging competing with scrolling, drawers, and
Manual Board pull-to-refresh. The earlier
`feature/direct-manipulation-drag-drop` branch at `0b8b0f2` did support touch
and pen pointer gestures, but predates the current mobile gesture guards.

The revised contract intentionally changes that decision: direct manipulation
returns as the primary mobile tile interaction, but it wins only when the
gesture starts on a draggable tile. Tap remains the secondary fallback.

## Existing implementation foundation

The code already contains most of the required state machine:

- `usePointerDragDrop` tracks source, pointer identity, movement threshold,
  preview, target resolution, valid release, cancellation, and return animation;
- `DragOverlay` renders the floating tile through a portal;
- `useBoardEditor` validates empty board destinations, editable board tiles,
  rack capacity, rack reordering, and board-to-rack returns;
- desktop HTML5 `draggable`, `dragstart`, `dragover`, and `drop` handlers remain
  available as a fallback path.

The implementation still needs to align with this contract:

- remove the blanket touch/coarse-pointer block while preserving source-based
  gesture ownership;
- prevent Manual Board pull-to-refresh from claiming tile-originated drags;
- avoid applying `touch-action: none` to every board cell when only draggable
  source tiles need gesture ownership;
- wire the visible Manual Board mobile rack to the same source and drop path as
  the desktop rack;
- keep native HTML5 fallback behavior consistent for board-to-rack drops;
- let hybrid devices use mouse, touch, and pen according to the actual pointer
  event rather than only the primary pointer media query.

## Move semantics

The contract supports moving a tile to an available destination, not swapping
two occupied board cells:

- rack → empty board square;
- editable board tile → empty board square;
- editable board tile → available rack position;
- rack → rack reorder.

An occupied board square is invalid. A full rack is invalid for a board-to-rack
return. Invalid releases never partially mutate board or rack state.

## Acceptance checklist

Test at mobile, tablet, hybrid, and desktop sizes with touch, pen, and mouse:

1. Press a rack tile and move it; the preview animates to 110% of tile size
   and follows the finger or pointer.
2. Drag a new rack tile to an empty board coordinate; it commits without
   triggering pull-to-refresh, including from the upper half of the screen.
3. Drag an editable board tile to another empty square or the rack; it commits.
4. Release over an occupied square, full rack, drawer, or page background; the
   tile returns and no state changes.
5. Pull from the upper half of Manual Board without starting on a draggable
   tile; pull-to-refresh still works.
6. Tap without crossing the movement threshold; the normal tap flow remains.
7. Confirm no green/red board or rack target highlighting appears.
8. Confirm read-only previews, saved board tiles, and completed games remain
   non-draggable.
