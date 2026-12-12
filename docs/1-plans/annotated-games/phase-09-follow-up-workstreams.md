# Phase 09 — Follow-up Workstreams

## Status

Planned on `docs/annotated-games-follow-up-plan`. Each workstream is isolated
on its own branch and can be reviewed or merged independently.

## Why this phase exists

The core Annotated Games flow is implemented, but the audit found cleanup,
metadata, persistence-hardening, test-coverage, and release-verification work
that should not be mixed into one large change.

## Branch order

### 1. `feat/annotated-games-list-metadata`

Add score summaries, completion reason, and completion timestamps to private
game list responses and cards.

Acceptance:

- Ongoing cards show both player scores when available.
- History cards show completion reason and completion date.
- Existing owner filtering remains unchanged.

### 2. `hardening/annotated-games-atomic-actions`

Move multi-table action persistence into a Supabase transaction/RPC with actor,
owner, and turn-number checks.

Acceptance:

- A failed action cannot leave games, players, and turns partially updated.
- Concurrent or duplicate submissions cannot create a second turn.
- Resignation uses the same guarded persistence boundary.

### 3. `test/annotated-games-api-coverage`

Add focused route and persistence-boundary tests using deterministic fixtures or
Supabase mocks.

Acceptance:

- Ownership filtering is tested.
- Completed-game rejection is tested.
- Play, exchange, pass warning, resignation, and empty-rack ending are tested.
- Duplicate turn ordering is tested.

### 4. `chore/annotated-games-prototype-cleanup`

Remove or isolate dead mock entry points without removing reusable board and
validation utilities.

Acceptance:

- `NewGame.tsx`, the unused home mock, and unused static game records are
  removed or clearly marked as legacy.
- The active UUID game route does not fall back to mock gameplay.
- Public Reference Games keep only the data needed for reference review.

## Release verification

After the branches are merged into a release candidate:

- Apply the annotated-games migration in a non-production Supabase project.
- Run the full automated checks.
- Test signed-out Reference Games and signed-in private games manually.
- Test 320px, 375px, 390px, tablet, and desktop layouts.
- Verify the production deployment from `main`.

## OUT OF SCOPE — NOT IMPLEMENTED IN THIS RELEASE

These are outside the annotated-games release scope. They are not implemented
or covered by the current release acceptance criteria; deployment does not
claim support for them.

- Automatic proof that no legal move exists.
- Tournament-specific resignation or forfeit rules.
- Realtime multiplayer synchronization.
- Challenge rules.
- Opponent accounts, invitations, and public profiles.
