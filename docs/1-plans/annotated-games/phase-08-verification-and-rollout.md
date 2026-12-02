# Phase 08 — Verification and Rollout

## Status

Automated verification completed locally. Manual viewport and Supabase
migration checks remain release-operator tasks before merging the branch.

Latest checks:

- `pnpm typecheck` — passed.
- `pnpm test` — 19 files, 87 tests passed, 4 skipped.
- `pnpm build` — passed for client and server bundles.
- `git diff --check` — passed.

## Goal

Verify the complete mobile-first annotated-game flow, document the final
contracts, and remove or isolate prototype paths without breaking Reference
Games.

## Dependencies

- Phases 01–07.

## Automated checks

- `pnpm typecheck`
- `pnpm test`
- `pnpm build`
- `git diff --check`

Add focused tests for:

- turn navigation boundaries;
- current versus historical mode;
- return-to-current/latest behavior;
- ownership filtering;
- action ordering and duplicate submission protection;
- pass-streak warning and terminal pass;
- empty-bag plus empty-rack ending;
- resignation completion;
- completed-game action rejection.

## Manual mobile checks

Verify at approximately 320px, 375px, and 390px widths:

- board fits without horizontal page scrolling;
- tap placement and blank selection work;
- action bar remains reachable;
- exchange sheet and resignation dialog fit the viewport;
- disabled historical controls are understandable;
- Return to current turn is obvious;
- Previous/Next works without keyboard access.

## Manual tablet and desktop checks

- Board and history/sidebar do not compete for width.
- Keyboard arrows navigate only when focus is outside form controls.
- Historical controls remain disabled after resize.
- Deep links open the intended game and turn.

## Data and security checks

- Run migrations against a non-production Supabase project first.
- Confirm RLS and server ownership checks independently.
- Confirm public Reference Games remain accessible signed out.
- Confirm private game endpoints reject another user's game ID.
- Confirm local JSON fallback remains limited to Reference Games.

## Prototype cleanup

- Remove or isolate static `games`, `recentGames`, and mock move-history data.
- Keep useful board/rack interaction code from `Game.tsx`.
- Keep `ScrabbleBoard` and pointer interaction utilities shared.
- Document any intentionally deferred score or challenge behavior.

## Release criteria

- Every phase's acceptance criteria is checked off.
- Each phase document remains under 200 lines.
- Public Reference Games and private user games use separate APIs.
- Mobile-first flow is verified before desktop polish is accepted.
- The branch is reviewed before merging into `main`.
