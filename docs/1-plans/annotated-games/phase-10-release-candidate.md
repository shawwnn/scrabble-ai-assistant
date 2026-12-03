# Phase 10 — Annotated Games Release Candidate

## Purpose

Combine the independently reviewed follow-up branches into one local release
candidate. This phase verifies integration without changing `main`, GitHub, or
the deployed site. The existing Supabase project required the documented
compatibility migration as a prerequisite and that migration is recorded in
Phase 11.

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

## Integration record

- [x] Compatibility branch merged into the local release-candidate branch.
- [x] Typecheck passed.
- [x] Full test suite passed: 20 files and 93 tests.
- [x] Production client and server build passed.
- [x] `git diff --check` passed.
- [x] Live schema and RLS smoke checks passed; the guarded RPC returned the
      expected owner-conflict response for a nonexistent game.
- [x] Signed-out Reference Games checked at 390px and 375px; no horizontal
      overflow was observed, mobile quick-place controls were present, and
      Next/Previous replay navigation moved between turns correctly.
- [x] Mobile `/games` authentication gating and `/games/new` board-first setup
      checked at 375px with no horizontal overflow.
- [x] Authenticated Google OAuth login, private game creation, one pass, ongoing
      list persistence, reopen, previous-turn replay, and return-to-current
      behavior checked with one owner. The legacy `games_current_player_fkey`
      failure was fixed by the Phase 11 follow-up migration and route cleanup.
- [ ] Full authenticated action matrix and owner isolation with a second
      identity.
- [ ] Mobile-width replay and action checks, followed by tablet and desktop
      confirmation.
- [ ] Merge to `main`, push, and deployment approval.

The unchecked items remain release gates. The authenticated smoke flow now
passes after the live legacy-FK compatibility fix, but it covered one owner and
one pass only. Full action coverage, second-identity isolation, responsive
authenticated checks, and release operations remain open.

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
