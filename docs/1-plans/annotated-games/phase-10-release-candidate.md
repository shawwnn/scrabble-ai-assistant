# Phase 10 — Annotated Games Release Candidate

## Purpose

Combine the independently reviewed follow-up branches into one local release
candidate. This phase verifies integration without changing `main`, Supabase
data, GitHub, or the deployed site.

## Included workstreams

- Private game-list score and completion metadata.
- Atomic play, exchange, pass, and resignation persistence through Supabase.
- Owner, actor, and turn-order conflict guards.
- Private route API coverage with deterministic Supabase-shaped fixtures.
- Prototype entry-point cleanup and legacy-route isolation.

## Automated gate

Run these commands from this branch:

```bash
pnpm typecheck
pnpm test
pnpm build
git diff --check
```

The candidate must pass all four commands before any merge or deployment.

## Manual gates

- Apply `20261202_annotated_games.sql`, the compatibility migration when
  upgrading the existing prototype schema, and then
  `20261202_annotated_games_action_rpc.sql` in a non-production Supabase
  project.
- Verify owner isolation with a second authenticated identity.
- Verify signed-out Reference Games remain public.
- Test create, play, pass warning, exchange, resignation, empty-bag ending,
  replay navigation, and return-to-current behavior on mobile widths.
- Confirm tablet and desktop layouts after the mobile pass.

## Exit criteria

This phase is ready to merge when automated and manual gates pass, the SQL
migrations are recorded as applied in staging, and the release operator has
approved the production deployment. Realtime multiplayer, challenges, opponent
accounts, invitations, and final unplayed-tile adjustments remain deferred.
