# Phase 11 — Existing Supabase Schema Compatibility

## Why this phase exists

The configured Supabase project already contains the original prototype tables.
They have gameplay columns, but they do not yet have the owner, role, turn
number, completion, or action columns required by private annotated games.

## Implementation

`20261202_annotated_games_compatibility.sql` upgrades those tables in place.
It uses `add column if not exists`, backfills safe defaults, numbers existing
turns, creates the private indexes, and recreates owner-scoped RLS policies.
It also neutralizes the obsolete `games.current_player` default and foreign
key while preserving that column and its captured values. The create route
cleans up newly generated players if a later game or membership insert fails.
It does not delete or rewrite captured board, rack, score, or move payloads.

## Apply order

1. `20261201_owner_profiles.sql`
2. `20261202_annotated_games.sql`
3. `20261202_annotated_games_compatibility.sql`
4. `20261203_annotated_games_legacy_fk_compatibility.sql` for projects that
   applied the original compatibility migration before this follow-up existed.
5. `20261202_annotated_games_action_rpc.sql`

On the current project, the first two gameplay tables already exist, so the
compatibility migration is the required bridge before the RPC can run.

## Verification

- Confirm `games.owner_id` and `games.current_player_id` exist.
- Confirm `turns.turn_number`, `turns.action_type`, and
  `turns.pass_streak_after` exist.
- Confirm the RPC returns the expected owner-conflict error for a zero UUID,
  rather than a missing-column error.
- Re-run the private API and manual action checks afterward.

The configured Supabase project passed the first three checks. Anonymous reads
of `games` are rejected by RLS, the new `games` and `turns` columns are
available through REST, and a guarded zero-UUID RPC probe returns
`game_state_conflict: game not found for owner` without mutating data. The
follow-up legacy-FK migration was applied and verified live: the obsolete
`current_player` default is null and no foreign key remains on that column.

The authenticated browser then created a private game, saved one pass, listed
it under ongoing games, reopened it, replayed turn 1, and returned to the
current turn. The initial failed attempt left one orphan test-player row from
before the cleanup guard was added; the route now compensates for failed game
or membership inserts, and the new successful flow created no additional
orphan from that failure path. After verification, the two named test games
and all three named test-player rows were removed and verified absent.
