# Ongoing Game Tile Bag Viewer

## Goal

Let a player inspect the real remaining tile bag while annotating an ongoing
game. The viewer is informational only: it must not draw, select, reorder, or
otherwise mutate tiles.

## Reused persisted flow

The ongoing-game route already owns the authoritative bag state:

```text
Supabase games.bag
        ↓ GET /api/games/:gameId
PersistedGame.bag + bagCount
        ↓
Game.tsx
        ↓
BagTilePicker (disabled/read-only)
```

The existing server action flow updates this same bag when the user selects a
rack, plays an observed turn, exchanges tiles, or confirms replenishment. Each
successful mutation returns a freshly loaded `PersistedGame`, so the viewer
reflects the latest state held by this screen.

The prototype-only `getUnseenCounts()` path is intentionally not used here.
That helper infers an unseen inventory from visible board and rack data; it is
not the saved bag for a persisted ongoing game.

## UI surfaces

- Desktop: `Tile Bag` button in the ongoing-game Turn actions panel.
- Mobile/tablet: `Tile Bag` in the fixed secondary action row.
- Desktop opens a right-side sheet; narrow mobile opens a bottom sheet.
- The sheet reuses `BagTilePicker` with an empty board, no selected IDs, a
  zero selection limit, and disabled controls so the displayed tiles are the
  exact remaining bag inventory.

## State and lifecycle

- The action is shown only for an ongoing, current board view.
- Completed games and historical replay snapshots do not expose the action.
- Closing the sheet returns directly to the board and preserves the pending
  move.
- The viewer does not add a new API route or database table.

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
