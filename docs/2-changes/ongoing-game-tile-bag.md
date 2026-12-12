# Ongoing Game Tile Bag Viewer

Last updated: 2026-12-13

## Goal

Let the user inspect the complete known tile inventory while annotating an
ongoing game. The viewer is informational only: it must not draw, select,
reorder, or otherwise mutate tiles.

The tile bag is an unseen-tile view, not merely a rendering of the persisted
bag array. It renders every known physical copy:

- Tiles still in `game.bag` are unseen and remain full color.
- Tiles on the board are seen and render at low opacity.
- Tiles in the current user's rack are seen and render at low opacity.

This preserves duplicate letters. If one P is on the board and the other P is
in the user's rack, both P tiles are shown and both are muted. If one P is on
the board and another P remains unseen in the bag, one P is muted and the
other is full color.

## Reused persisted flow

The ongoing-game route owns the authoritative unseen bag state, while the
board and current user's rack provide the known seen copies:

```text
Supabase games.bag + game board + user's rack
        ↓ GET /api/games/:gameId
PersistedGame.bag + board + user rack
        ↓
Game.tsx
        ↓
BagTilePicker (disabled/read-only viewer)
```

The existing server action flow updates this same bag when the user selects a
rack, plays an observed turn, exchanges tiles, or confirms replenishment. Each
successful mutation returns a freshly loaded `PersistedGame`, so the viewer
reflects the latest state held by this screen.

The prototype-only `getUnseenCounts()` path is intentionally not used here.
The persisted `game.bag` remains the authoritative source for unseen physical
tiles, while the board and current user's rack are appended as seen copies by
`client/lib/tile-bag-inventory.ts`.

The static Scrabble rules are also centralized in `shared/tiles.ts`. Both the
server bag generator and the legacy prototype helpers use its tile
distribution and point values; neither maintains a second tile definition.

Because unseen inventory can include hidden opponent tiles, the game also
stores a separate `bag_empty_confirmed` flag. When the user confirms that the
physical bag is empty, unseen tiles remain visible for observed opponent-play
validation but are no longer offered as user replacements or counted for
empty-bag endgame rules.

The Tile Bag control uses the shared `TileBagIcon` SVG. Its front tile contains
the live turn-aware count instead of showing a separate numeric badge. On the
user's turn, the candidate inventory count remains visible. On the opponent's
turn, the hidden current rack reserve is deducted from that preview while its
tile identities remain private.

## UI surfaces

- Desktop: `Tile Bag` button in the ongoing-game Turn actions panel during an
  active turn.
- Mobile/tablet: `Tile Bag` in the fixed secondary action row during an active
  turn.
- Desktop opens a right-side sheet; narrow mobile opens a bottom sheet.
- The sheet reuses `BagTilePicker` with the current board and user's rack, no
  selected IDs, a zero selection limit, and disabled controls.
- During the opponent's turn, the direct `Tile Bag` viewer remains beside
  `Type tiles`; its count reserves the hidden opponent rack without exposing
  the rack letters. The separate `Pick Tiles` flow remains available for
  recording an observed opponent rack.

## State and lifecycle

- The action is shown only for an ongoing, current board view during the user's
  turn.
- Completed games and historical replay snapshots do not expose the action.
- Closing the sheet returns directly to the board and preserves the pending
  move.
- Full-color unseen tiles remain the only selectable tiles in reusable picker
  flows; seen board/rack tiles are disabled.
- The viewer uses the persisted bag-state action and the additive
  `bag_empty_confirmed` column; it does not mutate the unseen tile list when
  the physical bag is marked empty.
- The **Mark physical bag empty** action is reversible and persists the
  physical draw state separately from the unseen inventory. It is available
  from the Tile Bag viewer and the Ongoing Game action menu.

## Realtime boundary

This feature is server-backed, not a Supabase realtime subscription. It is
fresh on initial load and after successful actions submitted by this screen.
If another client changes the same game, this page will not update until it is
reloaded or otherwise fetches the game again. A cross-client realtime sync
requirement would be a separate feature and should add an explicit refresh or
subscription contract rather than silently changing this viewer.

## Verification

Run:

```bash
pnpm typecheck
pnpm test
pnpm build
```

## Change log

### 2026-12-07 — Known versus unseen tile inventory

- Added board and current-user-rack copies to the tile-bag inventory.
- Full-color tiles now represent unseen copies still in `game.bag`.
- Board and rack copies render muted/low-opacity and cannot be selected.
- Kept duplicate physical copies visible, including the two-P example where
  one copy is on the board and the other is in the user's rack.
- Hid the direct `Tile Bag` viewer action during the opponent's turn while
  preserving the separate observed-rack `Pick Tiles` flow.

### 2026-12-13 — Turn-aware Tile Bag mark

- Added the shared two-tile `TileBagIcon` SVG with the live count centered in
  the front tile.
- Reused the same mark across ongoing-game desktop/mobile actions, Manual
  Analyzer actions, and the legacy prototype control.
- Centralized the turn-aware count calculation and added coverage for normal,
  opponent, partial-rack, and zero-count states.
