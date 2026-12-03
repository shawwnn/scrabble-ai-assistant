# Phase 09B — Prototype Entry-Point Cleanup

## Completed on

`chore/annotated-games-prototype-cleanup`

## Changes

- Removed the unused static home page and the old `NewGame.tsx` mock setup.
- Removed the static `games` and `recentGames` records that powered those
  screens.
- Kept the shared board component and board/rack helpers used by current
  annotated-game code.
- Changed non-UUID game URLs to redirect to the real private game list instead
  of rendering the legacy in-memory prototype screen.
- Preserved `/new-game` as a compatibility redirect to `/games/new`.

## Why the prototype data remains partly in the repository

The large legacy `PrototypeGame` implementation still contains reusable board
interaction ideas and is not an active route after this change. It should be
removed in a later isolated deletion once those interaction patterns are either
covered by the persisted game UI or explicitly discarded.

## Verification

- No active route imports `Index.tsx` or `NewGame.tsx`.
- UUID game routes continue to load `PersistedActionGameShell`.
- Reference Games continue to use their public Supabase-backed API.
- The private game route no longer falls back to static mock gameplay.
