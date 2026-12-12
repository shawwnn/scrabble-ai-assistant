# Manual Board mobile refresh execution

Status: implemented on `docs/mobile-manual-board-audit`
Commit: `020c181`
Scope: Manual Board on mobile and tablet, using Ongoing Game as the interaction reference.

## TL;DR — Why pull-to-refresh looked intermittent

The first fix worked on the **Manual board** header, but a swipe starting in
the blank space above it or the preview below it could turn into ordinary
scrolling. The Board actions drawer could also pass a swipe to the page
behind it, where **Release to refresh** could appear. **Keyboard controls**
only opens a hotkey settings drawer. You can refresh as soon as the board opens.

With the page at the top and the drawers closed, pull down from anywhere in
the upper half of the Manual Board viewport, including the board cells. The
indicator follows your finger. Lift it when you see **Release to refresh**.
An empty board shows **Refreshing…** and reloads. If you have tiles, a rack,
or a JSON draft, the app asks before discarding your work. If a standalone PWA
keeps the same document alive after the reload request, the gesture unlocks
itself so the next pull works too. Taps still select board cells, and swiping
up still scrolls the page.

## Outcome

Manual Board now follows the mobile patterns established in Ongoing Game.
The board stays first, the rack sits directly below it, the main action row
stays reachable, and placement cycling remains in the existing one-row strip
above the board.

## Phase 0 — Establish the baseline

Status: complete.

The original flow was tested at 320 × 568 and 390 × 844. The main problems
were recorded in the [mobile audit](../manual-board-mobile-audit.md).

- Analyze was below the fold on a short phone.
- The rack was a text field instead of a visible tile rack.
- Results used a desktop-width table inside a phone drawer.
- Editing the rack during a preview could leave preview tiles on the board.
- Clearing, refreshing, replacing, and failed requests did not consistently
  preserve the user’s work or provide recovery in the current surface.

## Phase 1 — Rebuild the mobile visual structure

Status: complete.

- Reused the Ongoing Game seven-slot rack treatment with letter points.
- Added **Add rack** and **Edit rack** sheets for typing or pasting up to seven
  letters, including `?` for a blank.
- Kept the board first and the rack directly below it.
- Made the mobile action row sticky and safe-area aware.
- Kept **Pick tile** and **Load JSON** available from the action row.

Primary files include [AnalyzerManual.tsx](../../client/pages/AnalyzerManual.tsx),
[RackTileRow.tsx](../../client/components/RackTileRow.tsx), and
[MobileBoardActionBar.tsx](../../client/components/MobileBoardActionBar.tsx).

## Phase 2 — Align the action hierarchy with Ongoing Game

Status: complete.

- **Add rack** is the primary action when no rack exists.
- **Analyze** is the short blue primary action when a rack exists.
- **Results** reopens the cached analysis without running it again.
- **Pick tile**, **Clear**, and **Load JSON** stay in the same action area.
- Mobile refresh is a pull-down gesture at the top of the Manual Board. The
  indicator changes from **Pull to refresh** to **Release to refresh**, then
  shows **Refreshing…** while the app reloads.
- Pull refresh asks for confirmation when a board, rack, or JSON draft would be
  lost. Desktop keeps the header refresh control.

The action IDs and return paths are recorded in the
[mobile board action map](../mobile-board-action-map.md).

## Phase 3 — Preserve and expose placement cycling

Status: complete.

The existing placement-cycling behavior remains one 44 px row immediately
above the board, matching the supplied mobile reference image.

- Shows the word, score, previous arrow, position count, and next arrow.
- Updates highlighted board tiles, score, and remaining rack together.
- Wraps from the first placement to the last and from the last to the first.
- Uses cached placements, so arrow presses do not send another request.
- Shows **Only placement** when a word has one legal placement.
- Keeps the current preview when placement loading fails and offers **Retry**.
- Keeps the source board and rack unchanged until the user clears or edits the
  position.

The state isolation is owned by
[useManualAnalysis.ts](../../client/hooks/useManualAnalysis.ts), and the row
is rendered by [PlacementCycler.tsx](../../client/components/PlacementCycler.tsx).

## Phase 4 — Make recovery and replacement explicit

Status: complete.

- Invalid JSON keeps its draft when the sheet is dismissed and reopened.
- Existing positions require review before JSON replacement is applied.
- Clearing a populated board requires confirmation.
- Fixture-load failures keep the selected fixture and offer a retry.
- Empty fixture lists offer **Load JSON** and **Open Fixture Lab**.
- No legal moves offers **Edit rack** from the results surface.
- Analysis failures preserve the board and rack and allow retry.
- A blank board tile with no assigned letter reopens the letter picker when
  Analyze is pressed.

## Phase 5 — Verify the finished flow

Status: complete.

The browser acceptance flow checked the five reference viewport sizes.

| Viewport | Action row | Compact results | Cycling and clear |
| --- | --- | --- | --- |
| 320 × 568 | Pass | Pass | Pass |
| 360 × 640 | Pass | Pass | Pass |
| 390 × 844 | Pass | Pass | Pass |
| 430 × 932 | Pass | Pass | Pass |
| 768 × 1024 | Pass | Pass | Pass |

The flow also checked placement wraparound, changing scores across placements,
remaining-rack updates, the single-placement state, failed analysis, failed
placement loading, invalid JSON, replacement confirmation, clear confirmation,
fixture retry, empty fixtures, no legal moves, and reduced-height input at
320 × 330.

Repository checks completed as follows.

- `pnpm typecheck` passed.
- `pnpm build` passed for both client and server.
- `pnpm test` passed with 34 test files and 224 tests.
- Desktop Manual Board and Ongoing Game mobile results passed regression checks.

Native iOS and Android keyboard behavior remains a device-level follow-up.
Chrome touch emulation and reduced-height focused-input checks passed.

## Deliverables

- [Mobile audit with before and after screenshots](../manual-board-mobile-audit.md)
- [Mobile board action map](../mobile-board-action-map.md)
- [Placement cycling notes](./manual-placement-cycling.md)
- [Refreshed board screenshot](../images/manual-board-mobile-audit/refreshed-board-390.png)
- [Refreshed compact results screenshot](../images/manual-board-mobile-audit/refreshed-results-320.png)
- [Refreshed placement cycling screenshot](../images/manual-board-mobile-audit/refreshed-placement-320.png)
