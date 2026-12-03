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

The configured Supabase project has passed the first three checks. Anonymous
reads of `games` are rejected by RLS, the new `games` and `turns` columns are
available through REST, and a guarded zero-UUID RPC probe returns
`game_state_conflict: game not found for owner` without mutating data. The
authenticated browser reached the app successfully as the Shawn account, but
creating a game failed because the legacy `games.current_player` foreign key
still participates in the insert and rejects the player ID. The compatibility
migration must neutralize or bridge this legacy column before authenticated
action checks can pass. The failed create request also left one orphan test
player because the route previously inserted players before the game; the
create route now compensates for failed game or membership inserts.
