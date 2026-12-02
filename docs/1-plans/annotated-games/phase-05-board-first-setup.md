# Phase 05 — Board-First Game Setup and Ongoing Shell

## Status

Implemented for the board-first entry and server-backed shell. Turn actions,
replay controls, and full state hydration continue in Phases 06–07.

## Goal

Replace the mock setup flow with a mobile-first board entry point. Starting a
game should lead directly to the board rather than a long configuration form.

## Dependencies

- Phase 04 private persistence.
- Existing `ScrabbleBoard` and board interaction utilities.

## Existing code to reuse

- `client/pages/Game.tsx` board layout and tile placement concepts.
- `ScrabbleBoard` and `usePointerDragDrop`.
- `BlankTileDialog`, `MobileTilePicker`, and keyboard tile status.
- Existing tile values and coordinate helpers.
- `AuthProvider` for the current user identity.

Do not carry forward the mock `games`, `moveHistory`, `suggestions`, or static
score constants as persistent game state. The current `Game.tsx` is an in-memory
prototype and should be adapted around the private game response.

## Board-first setup

The first board screen provides a compact setup state:

- opponent name input, defaulting to `Opponent`;
- first player choice: User or Opponent;
- dictionary/ruleset choice if required by the current product;
- Start Game action.

After Start Game, the same screen becomes the active annotation board. Avoid a
separate multi-page wizard or additional setup form.

## Mobile layout

```text
user score | opponent score
turn/status banner
board
user rack or observed move input
action bar
replay pager
```

The user stays on the left and the opponent on the right on every viewport.
Desktop may place history and metadata beside the board.

## Historical mode

When the selected turn is earlier than the current state:

- render the stored board snapshot;
- disable Play, Pass, Exchange, and Resign;
- show **Return to current turn**;
- keep Previous/Next navigation active.

Returning to current restores the server-provided active board and actor.

## Acceptance criteria

- Starting a game enters the board flow directly.
- Opponent name can be edited inline before the first turn.
- First player is stored and determines the first active actor.
- The board works at 320px–390px without horizontal page scrolling.
- Refreshing an ongoing game restores its server state.
- Historical state cannot submit actions.

## Non-goals

- No game action completion rules yet.
- No history list replacement yet.
- No opponent rack inference.
