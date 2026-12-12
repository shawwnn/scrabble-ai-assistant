# Phase 04 — Private Game Persistence

## Status

Persistence boundary implemented on this branch. Board-first setup and turn
action mutations remain in later phases.

## Goal

Create the authenticated persistence boundary for user-owned annotated games.
The server becomes authoritative for ownership, state transitions, and saved
turn history.

## Dependencies

- Phase 01 contract.
- Existing `AuthProvider`, auth middleware, and Supabase client.
- Existing `server/routes/games.ts` as a starting point.

## Existing code to reuse

- `server/routes/games.ts` load-game and move-submission structure.
- `server/db/supabase.ts` server-only Supabase client.
- `server/game/rules.ts` and dictionary checks.
- The intended `games`, `players`, `game_players`, and `turns` model in the
  existing database design documents.

## Schema requirements

Add or verify migrations for:

- `games`: owner, status, dictionary, board, bag, current player role,
  pass streak, first player role, ended reason, ended by, timestamps.
- `game_players`: game membership, role, display name, score, and nullable rack.
- `turns`: game, number, actor role, action type, move data, words, score delta,
  board after, optional rack snapshots, pass streak, and timestamp.

The opponent may be a named non-account participant. Do not require a second
authenticated user for annotation.

## Privacy rules

- User-game reads require authentication and ownership.
- User-game writes require authentication and ownership.
- Reference-game reads remain public and use `reference_documents`.
- Never expose a user's game through the public reference endpoints.
- Enforce ownership server-side; client hiding is not sufficient.

The current owner-only authentication setup may need a carefully scoped
multi-user policy before private history can be released broadly.

## API shape

Provide or formalize:

```text
POST /api/games
GET  /api/games?status=ongoing
GET  /api/games/:gameId
POST /api/games/:gameId/actions

GET  /api/games/:gameId

The game response includes the ordered saved turns and their board snapshots;
there is no separate turns endpoint in the current implementation.
```

Use one transition endpoint for play, exchange, pass, and resignation only if
the request schema remains explicit and type-safe.

## Acceptance criteria

- A user can create and retrieve only their own game.
- A game reload returns the same board and turn history.
- Every accepted action is durable before the client shows it as current.
- Invalid ownership or stale-turn requests fail safely.
- Database policies and server checks are both covered by tests.

## Non-goals

- No new UI.
- No opponent account invitations.
- No realtime subscriptions.
- No final-result presentation; that belongs to the result UI phase.
