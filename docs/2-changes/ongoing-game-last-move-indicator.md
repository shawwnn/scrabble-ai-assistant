# Ongoing Game Last Move Indicator

## Status

Implemented on the ongoing private game detail view for desktop and mobile.

## Purpose

Show the latest completed move immediately above the scorecards. The indicator
keeps showing that move until another move is completed. When a game has no
completed turns yet, it shows whose turn it is instead.

Examples:

- `My Turn`
- `Opponent’s Turn`
- `You played OX for 18 points`
- `Jen213ess played POI for 42 points`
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

The message uses the saved turn score and player identity. It does not
recalculate scores, query Supabase, or maintain independent game state.

## Implementation

- `client/lib/game-status.ts` selects the latest completed turn and formats
  play, pass, and exchange messages.
- `client/components/game/LastMoveIndicator.tsx` is the reusable presentational
  component.
- `client/pages/Game.tsx` renders the indicator immediately above the existing
  scorecards for ongoing games.
- `server/routes/games.ts` already returns ordered persisted turns, player
  names, scores, action types, and board snapshots.

No redundant `last_move` database field or migration was introduced.

## Scoring and persistence safeguards

Existing server scoring remains authoritative for both players and continues to
handle premiums, crosswords, blanks, and bingo bonuses. Board snapshots are
normalized before persistence so draft-only tile flags cannot affect later
turns. Existing atomic action recording and duplicate turn protection remain
in use.

## Validation

- Initial turn fallback for either player.
- Latest move remains visible after the current player changes.
- Player and opponent move messages use persisted scores.
- Pass and tile exchange messages.
- Move restoration after reopening a game.
- Duplicate action protection.
- Desktop and mobile responsive rendering, with local horizontal scrolling for
  long one-line messages.
- `pnpm typecheck` passed.
- `pnpm test` passed: 28 files, 178 tests.
- `pnpm build` passed for client and server bundles.
