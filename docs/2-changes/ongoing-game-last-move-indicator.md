# Ongoing Game Last Move Indicator

## Status

Implemented on the ongoing private game detail view for desktop and mobile.
Hook persistence is implemented on branch
`feature/ongoing-game-hook-detection` and requires the accompanying Supabase
migration before deployment.

## Purpose

Show the latest completed move immediately above the scorecards. The indicator
keeps showing that move until another move is completed. When a game has no
completed turns yet, it shows whose turn it is instead.

Examples:

- `My Turn`
- `Opponent’s Turn`
- `You played OX for 18 points`
- `Jen213ess played POI for 42 points`
- `Judor played IN for 40 points · Hook: N`
- `You passed`
- `Opponent exchanged 2 tiles`

## Data flow

```text
PersistedGame.turns + currentPlayerId
                ↓
        getGameStatusMessage()
                ↓
        LastMoveIndicator
```

The message uses the saved turn score, player identity, and nullable hook
string. The component does not recalculate scores, query Supabase, or maintain
independent game state. The first saved word is the word on the placement line
for a multi-tile play, or the complete formed word for a one-tile play. A
multi-tile play may also persist a perpendicular hook word; a one-tile play
persists the existing anchor letter instead because no direction is
established. The status sentence does not duplicate the hook word.

## Implementation

- `server/game/hooks.ts` detects words formed by a confirmed play that use at
  least one pre-existing board tile and serializes the hook deterministically.
  A multi-tile play stores the hook word; a one-tile play stores the existing
  anchor letter.
- `client/lib/game-status.ts` selects the latest completed turn and formats
  play, pass, exchange, and persisted hook messages.
- `client/components/game/LastMoveIndicator.tsx` is the reusable presentational
  component.
- `client/pages/Game.tsx` renders the indicator immediately above the existing
  scorecards for ongoing games.
- `server/routes/games.ts` already returns ordered persisted turns, player
  names, scores, action types, hook strings, and board snapshots. It invokes
  hook detection after dictionary validation for every confirmed play action.

The `20261206_annotated_game_turn_hooks.sql` migration adds the nullable
`turns.hook` text column and updates the atomic action RPC. Passes, exchanges,
and resignations persist a null hook. Existing turns remain valid with null.

No redundant `last_move` database field or migration was introduced.

## Scoring and persistence safeguards

Existing server scoring remains authoritative for both players and continues to
handle premiums, crosswords, blanks, and bingo bonuses. Hook detection consumes
the same validated words, normalized board snapshots, and submitted placements;
it never calculates or changes the score. Board snapshots are normalized before
persistence so draft-only tile flags cannot affect later turns. Existing atomic
action recording and duplicate turn protection remain in use.

## Validation

- Initial turn fallback for either player.
- Latest move remains visible after the current player changes.
- Player and opponent move messages use persisted scores.
- Confirmed player and opponent plays persist hook strings when applicable.
- Pass and tile exchange messages.
- Move restoration after reopening a game.
- Duplicate action protection.
- Desktop and mobile responsive rendering, with local horizontal scrolling for
  long one-line messages.
- `pnpm typecheck` passed.
- `pnpm test` passed: 29 files, 186 tests.
- `pnpm build` passed for client and server bundles.
