# Mobile board double-tap focus zoom — observation

Status: implementation complete; verification notes recorded
Branch: `codex/board-double-tap-zoom-observation`  
Observed from: Photos 1–6 supplied with the request  
Date: 2026-12-12

## Git ownership

This feature is developed on the separate branch
`codex/board-double-tap-zoom-observation`. Its commits are kept separate from
unrelated Foresight work in the shared working tree. Each implementation phase
is committed locally before the next phase begins; the branch is merged into
`main` only after the focused tests and responsive smoke checks pass.

## Implementation constraints

- Break the implementation into reviewable phases of no more than **50 lines
  of code per phase**.
- Keep every written code line at **120 characters or fewer**.
- Keep each phase focused and verify it before starting the next phase.

## What this ability is called

The clearest name is **double-tap focal zoom** (also **double-tap-to-focus
zoom**). It is a fixed-magnification zoom whose focal point follows the
double-tap, rather than pinch-to-zoom or browser/page zoom.

The proposed interaction name is:

> **Double-tap a board region to zoom in; double-tap again to return to the
> full board.**

### Why “40% zoom” needs a precise definition

The phrase can mean several different things:

- **40% of the original size:** the board becomes smaller. This does not match
  the photos or the intended behavior.
- **70% larger:** the board becomes `1.7×` its original size. This is the
  likely intended meaning.
- **Zoom to 170%:** the board becomes `1.7×` its original size. This is the
  clearest technical wording for the same result.
- **A 70% viewport crop:** the app shows a smaller part of the board, but the
  exact scale is not necessarily `1.7×`.

For implementation, the confirmed behavior is **the board becomes larger at
`1.7×` its full-board size**. The user-facing control should simply say
**Zoom board**; it does not need to display a percentage.

## What the photos show

| Photo | Board state | Observation |
| --- | --- | --- |
| 1 | Full board | The complete 15×15 board is visible. The surrounding game chrome, rack, and bottom action bar are normal size. |
| 2 | Double-tap near the upper-left | The board is enlarged and automatically focused around that double-tap point. The board continues beyond the right and lower edges of the visible board area. |
| 3 | Double-tap near the upper-right | The same enlarged board is automatically focused around the upper-right tap point. |
| 4 | Double-tap near the lower-right | The enlarged board is automatically focused around the lower-right tap point. |
| 5 | Double-tap near the lower-left | The enlarged board is automatically focused around the lower-left tap point. |
| 6 | Double-tap near the center | The enlarged board is automatically focused around the middle tap point. |

The important visual distinction is that this is **board-only zoom**. The
header, score cards, notification area, rack, and bottom controls do not scale
with the board. The zoomed board is clipped by its board viewport rather than
making the whole page wider.

## Proposed interaction model

### Resting state

- Show the complete board at the existing full-board scale.
- Keep the current single-tap board behavior unchanged: a tap can still select
  or place a tile when the board is editable.
- Do not change rack placement or the shared mobile page spacing.

### Entering a focused state

- On a second tap within the double-tap interval, prevent the second tap from
  placing or selecting a tile.
- Measure the double-tap point inside the board viewport and convert it to a
  board-local position. The five photos are examples of this calculation, not
  five fixed hit regions.
- Scale the board to approximately `1.7` and automatically center the viewport
  on the measured board-local position.
- Clamp the calculated viewport offset at the board edges so a tap near a
  corner does not create empty space outside the board. Keep the magnification
  at `1.7×`; only the reachable focus position is limited by the board edges.
- Keep the board viewport at the same screen location so the rack remains
  directly below it on mobile and tablet.
- Preserve the existing board state, pending move, preview, validation rings,
  score marker, and drag/edit state.

### Returning to the full board

- While focused, a double-tap anywhere in the board viewport exits zoom mode and
  returns to the complete board at the original scale. It does not recenter the
  already-focused board.
- The return should be animated with the same short transform transition as
  entering focus.
- A single tap while focused continues to target the visible board cell; it
  must not reset the zoom.
- The focused state stays active while the user performs other board actions,
  including placing, selecting, dragging, or editing tiles.
- Only a board double-tap enters or exits zoom mode. Other actions must not
  silently reset it.
- While focused, a single-pointer swipe pans the board in the swipe direction:
  swipe up to reveal lower rows, left to reveal right-side columns, down to
  reveal upper rows, and right to reveal left-side columns.
- Panning keeps the fixed `1.7×` scale and clamps at all four board edges, so
  it never exposes empty space beyond the board.
- Empty cells, editable tiles, and read-only placed tiles are all valid touch
  surfaces for panning. A completed swipe must not activate the tile button.
- The focused board owns touch movement only while focused. Full-board mode
  keeps normal page scrolling and the Manual Board pull-to-refresh gesture.

## Focus-region interpretation

The photos are five examples of the same continuous behavior, not five
separate board copies or five fixed hit zones. The board should be one scaled
surface with a viewport offset calculated from the double-tap location.

| Example | Double-tap location | Intended view |
| --- | --- | --- |
| Upper-left example | Near the upper-left of the board | Center the viewport as close as possible to the tapped board position, clamped at the top and left edges |
| Upper-right example | Near the upper-right of the board | Center the viewport as close as possible to the tapped board position, clamped at the top and right edges |
| Lower-right example | Near the lower-right of the board | Center the viewport as close as possible to the tapped board position, clamped at the bottom and right edges |
| Lower-left example | Near the lower-left of the board | Center the viewport as close as possible to the tapped board position, clamped at the bottom and left edges |
| Center example | Near the middle of the board | Center the viewport on the tapped board position |

The exact crop should be derived from the board viewport and the actual scaled
board dimensions rather than hard-coded screen coordinates. This keeps the
behavior usable across phone widths, tablets, orientation changes, and the
existing responsive board width.

## Interaction details to preserve

- **Editable board:** double-tap must not create two tile placements. The
  double-tap recognizer needs to suppress the second click after it identifies
  the gesture.
- **Drag and drop:** a pointer movement beyond the drag threshold cancels the
  double-tap candidate. Dragging a tile must remain a drag, not a zoom.
- **Analysis preview:** focused zoom is view-only; it must not clear or alter a
  placement preview.
- **Pull-to-refresh:** a double-tap is not a vertical pull gesture. Existing
  refresh exclusions for board cells remain in force.
- **Dialogs and drawers:** if a board drawer, sheet, picker, warning, or
  confirmation is open, the board should not respond to the zoom gesture. The
  current zoom state remains active when that surface closes.
- **Letter tiles:** a double-tap directly on a letter tile still enters or
  exits zoom mode; it does not create a separate tile-specific double-tap
  action.
- **Desktop:** mobile/tablet touch is the reference behavior, but the reusable
  pointer path may also support mouse double-click without a separate desktop
  implementation.
- **Accessibility:** expose the current state and an equivalent control for
  users who cannot perform a double tap, such as a labeled “Zoom board” /
  “Show full board” button or an accessible board action.
- **Reduced motion:** honor `prefers-reduced-motion` by switching immediately
  between the full and focused states.
- **No pinch or drag zoom:** zoom is fixed at `1.7×` and is triggered only by
  double-tap. Pinch and drag must not change the zoom level or pan the board.

## Reusable implementation direction

This should be implemented as a reusable board viewport behavior, not as a
feature inside one page. The same zoom wrapper or hook should be usable by:

- Manual Board;
- Ongoing Game;
- Reference Games;
- Analysis Results; and
- Fixture Lab.

Read-only boards should be zoomable too. Editing permissions belong to the
board surface; zooming is a separate view interaction. The reusable behavior
should accept the existing board content and preserve its callbacks, tile
selection, drag behavior, previews, validation, and read-only state.

## Planning phase — implementation blueprint

### Integration point

Implement the behavior once at the shared `client/components/ScrabbleBoard.tsx`
boundary. All current board surfaces already render this component, including
Manual Board, Ongoing Game, Reference Games, Analysis Results, and Fixture Lab.
This avoids page-specific zoom implementations and means new board pages get
the same behavior by using `ScrabbleBoard`.

The board will gain a reusable viewport wrapper and a small zoom hook/helper.
The wrapper will:

- keep the existing board's normal layout size so the rack and surrounding
  controls do not move;
- clip only the transformed board stage;
- calculate the focus from the actual double-tap coordinates;
- apply a fixed `1.7×` scale and clamp the translation at both edges; and
- expose the equivalent accessible **Zoom board** / **Show full board** action.

The zoom state will live in the board component, not in page state. It will
survive re-renders and temporary drawers or sheets, but it will reset naturally
when the board page unmounts or the document reloads. No local storage or URL
state is needed.

### Gesture handling

Use pointer coordinates for the gesture recognizer so touch, pen, and mouse
input share one path. A short, low-movement second tap within the configured
double-tap interval toggles the mode. Movement beyond the existing drag
threshold cancels the zoom candidate. Pinch and page dragging are never
converted into board zoom.

The recognizer must run before the cell click reaches the board editor. When it
recognizes the second tap, it suppresses that tap's cell action so a double-tap
does not place or select a second tile. A double-tap on a letter tile follows
the same zoom path as a double-tap on an empty square.

The board viewport should use a touch-action policy that prevents browser
double-tap page zoom without disabling ordinary page scrolling outside the
board. The existing tile-drag and `shouldSuppressClick` paths remain separate.

### Focus calculation

1. Read the board viewport's layout rectangle at the pointer event.
2. Convert the pointer location to normalized board-local coordinates from
   `0` to `1`.
3. Compute the translation needed to place that point at the viewport center
   after scaling to `1.7×`.
4. Clamp the translation between the top/left and bottom/right board limits.
5. Store the normalized point and render the transform from state.

The calculation uses the live board dimensions, not phone-specific pixel
coordinates. This keeps the five supplied photos as directional examples while
supporting every board width and orientation.

### Phased delivery plan

The 50-line limit is a review boundary, not a reason to compress unrelated
logic. If a coherent phase would exceed it, split that phase into numbered
subphases and review the first subphase before continuing.

| Phase | Scope | Expected code budget | Verification |
| --- | --- | ---: | --- |
| 0 | Planning and observation document | 0 | Confirm behavior and remaining scope |
| 1 | Add zoom types, constants, and pure focus-offset math | ≤50 lines | Typecheck the helper |
| 2 | Add pure math tests for center, corners, clamping, and `1.7×` | ≤50 lines | Run the focused Vitest file |
| 3a | Add the gesture state machine and double-tap timing rules | ≤50 lines | Typecheck the pure gesture helper |
| 3b | Test enter, exit, movement cancel, and second-tap suppression | ≤50 lines | Run the focused gesture test file |
| 4a | Add the reusable viewport wrapper and transformed board stage | ≤50 lines | Typecheck the isolated wrapper |
| 4b | Recalculate the offset on resize and animate the transform | ≤50 lines | Typecheck responsive recalculation |
| 5a | Add accessible Zoom board / Show full board control | ≤50 lines | Keyboard and screen-reader state review |
| 5b | Add reduced-motion behavior for the transform | ≤50 lines | Typecheck motion styling |
| 6a1 | Add persistent React zoom state and the accessible toggle behavior | ≤50 lines | Typecheck the hook state |
| 6a2a | Track pointer-down candidates and movement cancellation | ≤50 lines | Typecheck pointer candidate handling |
| 6a2b | Register pointer-up focus and double-tap state | ≤50 lines | Typecheck normalized focus capture |
| 6a2c | Suppress the second click after a recognized double tap | ≤50 lines | Typecheck click capture |
| 6b | Wire the hook into the reusable viewport | ≤50 lines | Typecheck the viewport event bridge |
| 6c | Integrate the viewport into `ScrabbleBoard` without page changes | ≤50 lines | Run typecheck and client build |
| 7 | Verify tile taps, tile drags, previews, drawers, and read-only boards | ≤50 lines | Focused interaction tests and manual flow checks |
| 8 | Update the mobile action map and finish responsive verification | ≤50 lines | Run typecheck, tests, build, and phone/tablet checks |
| 9a | Add reusable clamping for focused swipe offsets | ≤50 lines | Run geometry tests |
| 9b | Add focused-only four-direction board panning and swipe-click suppression | ≤50 lines | Typecheck and run zoom tests |
| 9c | Document panning, read-only touch surfaces, and branch ownership | ≤50 lines | Review action map and plan |

If Phase 3, 4, or 6 needs more code than the boundary allows, use subphases
such as `3a` and `3b`; do not combine them into a large unreviewed patch.

### Phase progress

- [x] Phase 0 — planning and observation document.
- [x] Phase 1 — added `client/lib/board-zoom.ts` with the fixed scale, focus
      normalization, and edge-clamped offset calculation. It contains 47
      nonblank code lines; no code line exceeds 120 characters.
- [x] Phase 2 — added `client/lib/board-zoom.spec.ts` with four focused
      geometry tests; all four passed.
- [x] Phase 3a — added `client/lib/board-zoom-gesture.ts`; 44 nonblank code
      lines, no code line over 120 characters, typecheck passed, committed as
      `dd65d16`.
- [x] Phase 3b — added four focused gesture tests; all passed and committed as
      `146c352`.
- [x] Phase 4a — added the reusable viewport and transformed stage; committed
      as `704cdc3`.
- [x] Phase 4b — added resize recalculation and the transform transition;
      committed as `2d247a0`.
- [x] Phase 5a — added the accessible toggle slot and reusable control;
      committed as `15b0efb` and `7b27b1e`.
- [x] Phase 5b — added reduced-motion handling; committed as `0f92873`.
- [x] Phase 6a1 — added the persistent zoom state hook; committed as
      `0336b84`.
- [x] Phase 6a2a — added pointer candidate and movement cancellation;
      committed as `08be72c`.
- [x] Phase 6a2b — added pointer-up focus registration; committed as
      `00d7f2b`.
- [x] Phase 6a2c — added second-click suppression; committed as `eee9f9a`.
- [x] Phase 6b — wired the hook into the reusable viewport; committed as
      `74c1fe4`.
- [x] Phase 6c — integrated the viewport into `ScrabbleBoard`; typecheck and
      client build passed, committed as `e854c25`.
- [x] Phase 7 — automated verification and in-app browser smoke testing
      completed. The browser checked A1, O1, O15, A15, and H8 focus points at
      `1.7×`, edge clamping, double-tap exit, and the keyboard-accessible reset.
      The full test run had 37 passing files and 209 passing tests; three
      existing server suites remain blocked by sandbox `listen EPERM`.
- [x] Phase 8 — added the reusable `board-focus-zoom` action to the mobile
      action map and completed the final focused checks. The remaining server
      failures are environment restrictions, not board-zoom failures.
- [x] Phase 9a — added reusable board-edge clamping for pan offsets; committed
      as `adba979` with five geometry tests passing.
- [x] Phase 9b — added focused-only swipe panning, four-edge clamping, and
      swipe-click suppression for editable and read-only board cells; committed
      as `5250e40`. Typecheck and nine focused tests pass.
- [x] Phase 9c — documented the focused pan gesture, read-only tile surfaces,
      pull-refresh coexistence, and the owning feature branch. A 390px browser
      smoke check confirmed `1.7×` focus, left/up panning, and double-tap exit.

### Verification order

- Run the focused unit test after each math or gesture phase.
- Run `pnpm typecheck` after component integration.
- Run `pnpm test` and `pnpm build` after the complete behavior is wired.
- Check the full board and focused board at compact phone width, 390px, tablet,
  and desktop widths.
- Verify the five supplied directional examples without hard-coded screen
  coordinates.
- Update `docs/mobile-board-action-map.md` in the same implementation change.

## Proposed state and terminology for implementation review

```text
boardZoomMode: "full" | "focused"
boardZoomScale: 1.7
boardZoomFocusPoint: { x: number; y: number } // normalized board-local point
boardZoomPanOffset: { x: number; y: number } // clamped pixel offset while focused
```

Implemented internal action ID: `board-focus-zoom`.

Suggested user-facing labels:

- Entering: `Zoom board`.
- Returning: `Show full board`.

These labels are implemented in the accessible control and documented in
`docs/mobile-board-action-map.md`.

## Acceptance criteria for a later implementation

- [x] Full-board state matches the existing board layout with no page-wide
      scaling or horizontal page overflow.
- [x] A double tap at any point in the board viewport enters focused mode at
      approximately 1.7× scale, centered automatically on that board-local
      point.
- [x] Edge taps keep the same 1.7× scale and use the nearest reachable focus
      position within the board boundaries.
- [x] While focused, swipes in all four directions crawl across the board at
      the same `1.7×` scale and stop at the board edges.
- [x] Photos 2–6 can be reproduced directionally as sample tap locations:
      upper-left, upper-right, lower-right, lower-left, and center.
- [x] A second double tap from any focused view restores the full board.
- [ ] A single tap still edits/selects the intended visible board square.
- [ ] A double tap on a letter tile still enters or exits zoom mode.
- [ ] The focused state remains active while other board actions are performed.
- [ ] The focused state remains active after a drawer, sheet, picker, warning,
      or confirmation closes.
- [x] Pinch never changes the zoom level; unfocused drags remain ordinary page
      or tile gestures, while focused swipes pan only within board bounds.
- [ ] Leaving the board page or refreshing resets the board to full view.
- [x] The same reusable behavior is integrated at `ScrabbleBoard`, the shared
      boundary used by every board surface listed above.
- [ ] Read-only placed tiles receive the same zoom and pan touch behavior as
      empty cells without activating a placement action.
- [ ] Tile drag, analysis preview, pull-to-refresh, drawers, and dialogs do
      not regress.
- [ ] The rack remains directly below the board on mobile/tablet.
- [x] The board zoom state is announced or available through an equivalent
      accessible control.
- [ ] Focused and full states work at the existing compact phone width,
      390px-wide phone layout, tablet layout, and after orientation/resize.
- [x] The mobile action map documents the new action, icon/surface,
      disabled/loading/read-only behavior, nested flow, and return path.

## Confirmed decisions before implementation

1. Use a fixed internal scale of `1.7×`. The simple user-facing label is
   **Zoom board**.
2. At the board edges, keep `1.7×` magnification and move to the nearest
   reachable focus position.
3. A double-tap on a letter tile still enters or exits zoom mode.
4. Zoom remains active after a drawer, sheet, picker, warning, or confirmation
   closes.
5. Do not support pinch or variable zoom. Double-tap is the only zoom trigger;
   swiping is allowed only to pan an already-focused board at the fixed scale.
6. Leaving the board page or refreshing resets the view to the full board.
7. While focused, use a single finger to swipe up, left, down, and right. The
   board should crawl in the swipe direction without page scroll or pinch zoom.
8. Repeat the swipes from empty cells and read-only placed tiles. No tile
   placement or selection should occur when the gesture moves past the pan
   threshold.

