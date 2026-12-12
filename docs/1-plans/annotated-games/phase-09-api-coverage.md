# Phase 09A — Annotated Games API Coverage

## Scope

`server/routes/games-api.test.ts` exercises the private game route contract with
an in-memory Supabase-shaped fixture. It keeps the tests deterministic and does
not require a project URL, a service-role key, or seeded production data.

## Covered behavior

- Authenticated owner filtering for the game list.
- Rejection of actions after a game is completed.
- Warning before the fourth consecutive pass and no persisted turn.
- Resignation ending the game without creating a normal turn.
- Terminal actions persisting final scores and the winner without changing
  resignation scores.
- Repeated stale submissions leaving exactly one persisted turn.

## Verification

Run the focused test with:

```bash
pnpm exec vitest --run server/routes/games-api.test.ts
```

The test uses a temporary localhost listener, so restricted environments may
need the same local test permission used by the existing analyzer route test.

## Boundary

These tests validate the HTTP contract and persistence calls. A non-production
Supabase project is still required for release verification of the SQL RPC,
row-level security, and migration ordering.
