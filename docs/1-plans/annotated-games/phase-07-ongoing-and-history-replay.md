# Phase 07 — Ongoing Games and Game History

## Status

Implemented for owner-scoped lists, persisted detail routes, snapshot replay,
and historical action disabling. Score-result summaries and richer completion
metadata remain follow-up polish.

## Goal

Connect private game lists and detail pages to persisted user-owned games while
reusing the same replay navigation used by public Reference Games.

## Dependencies

- Phase 02 replay foundation.
- Phase 04 private persistence.
- Phase 06 actions and completion.

## Existing UI to adapt

- `client/pages/OngoingGames.tsx` currently renders the static `games` array.
- `client/pages/History.tsx` currently renders static `recentGames`.
- `client/pages/Game.tsx` currently owns all state in React memory.
- `client/App.tsx` already has `/games`, `/games/:gameId`, and `/history` routes.

Replace mock data with authenticated API responses. Preserve route names where
possible to reduce navigation churn.

## Ongoing Games

- List only the authenticated user's ongoing games.
- Show opponent name, current actor, score summary when available, and updated
  time.
- Open the board in active mode by default.
- Allow historical turn navigation.
- Disable actions while historical and show **Return to current turn**.

## Game History

- List only the authenticated user's completed games.
- Show completion reason, opponent, result when available, and completed time.
- Open in read-only replay mode.
- Use **Go to latest turn** when the selected turn is not the final turn.
- Never show active Play, Pass, Exchange, or Resign behavior as available.

## Replay data flow

```text
API game + turns
      ↓
turn snapshot adapter
      ↓
useTurnNavigation
      ↓
TurnPager + board + state banner
```

Persisted `board_after` snapshots make replay deterministic and avoid rebuilding
history from incomplete opponent rack data.

## Mobile requirements

- Ongoing and History lists are single-column cards.
- Detail view prioritizes score header, board, rack/input, and actions.
- Turn history can be a compact selector or bottom sheet.
- Previous/Next remains visible without a desktop sidebar.

## Acceptance criteria

- A user cannot see another user's ongoing or completed games.
- Refreshing a detail page preserves the selected turn or defaults correctly.
- Ongoing historical mode cannot mutate the game.
- Completed history is fully replayable with buttons and touch.
- Public Reference Games and private Game History remain visually distinct.

## Non-goals

- Sharing private games.
- Public user profiles.
- Realtime collaboration.
