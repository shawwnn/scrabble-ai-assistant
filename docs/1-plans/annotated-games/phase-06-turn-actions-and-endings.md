# Phase 06 — Turn Actions and Game Endings

## Status

Implemented for the owner-scoped action endpoint and mobile action shell.
Turn writes still use the existing server persistence path; transaction/RPC
hardening belongs in verification and rollout.

## Goal

Implement the four user-facing decisions on the active board: play, exchange,
pass, and resign. Every accepted action becomes one durable turn or terminal
event without a separate Save Turn button.

## Dependencies

- Phase 01 action and end-state contract.
- Phase 04 private persistence.
- Phase 05 board-first setup.

## Action bar

Keep the controls together near the board and score header:

```text
Submit Play | Pass | Exchange | Resign
```

On mobile, use a sticky action area that does not cover the board or rack.
Exchange opens a bottom sheet for tile selection. Resign opens a confirmation
dialog. Historical mode keeps the controls visible but disabled.

## Play transition

1. User or opponent places observed tiles.
2. The server validates board geometry and dictionary words.
3. The server calculates the score delta.
4. The server commits board, bag, actor, turn, and snapshot state together.
5. The next actor becomes current unless the game ends.

Use the existing server rules/dictionary code instead of trusting client score
or word data. The client may provide immediate feedback, but the server decides.

## Exchange transition

- Select one or more tiles from the acting rack when known.
- Require the standard bag-size rule configured for this product.
- Exchange scores zero and advances the actor.
- Persist the exchange action and observed draw information only.
- Do not infer the opponent's hidden rack.

## Pass transition

- Rack, board, and bag remain unchanged.
- Score delta is zero.
- Advance the actor.
- Increment the explicit consecutive-pass count.
- Reset the count after a scoring play.

When the bag is empty and the next pass would complete the two-player pass
threshold, show:

> This pass will end the game because both players have passed twice in
> succession. Continue?

Only confirmation commits the terminal pass and marks the game completed.

## Resignation transition

- Confirm the action.
- Record `endedReason = resigned` and `endedBy`.
- Mark the game completed immediately.
- Keep both current scores unchanged and make the non-resigning player win.

## Empty-bag ending

After a valid play, if the bag is empty and the acting player's rack is empty,
mark the game completed with `empty_bag_and_rack` and settle the final result.

## Normal settlement

Subtract known unplayed user tiles and add that value to the opponent. If the
opponent rack is unknown, keep it unknown and use the known-user transfer
fallback. Persist final scores and the true winner or tie.

## Acceptance criteria

- Each accepted action creates one ordered history entry.
- Duplicate submissions cannot create duplicate turns.
- Pass warnings appear only when the ending threshold is reached.
- Completed games reject all new actions.
- Historical turns reject all new actions.
- Mobile action dialogs are usable with touch.

## Non-goals

- Automatic proof that no legal move exists.
- Tournament-specific resignation or forfeit rules.
- Realtime opponent synchronization.
- Challenge rules.
