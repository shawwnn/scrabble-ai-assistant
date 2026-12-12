# Phase 01 — Game Contract and Boundaries

## Goal

Freeze the domain language and state transitions before changing UI or database
code. This phase prevents Reference Games from being confused with private
user-owned annotated games.

## Dependencies

- None.
- Existing code and plans are reference material only.

## Scope

Define the canonical vocabulary:

- Reference Game: public development/reference record.
- User Game: private game owned by the authenticated user.
- Ongoing Game: user game that accepts another action.
- Completed Game: user game with a terminal status.
- Turn: one `play`, `exchange`, or `pass` action.
- Game Event: terminal `resign` action or future audit event.
- Current State: board/rack state ready for the next turn.
- Replay State: board snapshot for a completed turn.

## Canonical roles

Use stable roles instead of assuming the logged-in user starts:

```text
user
opponent
```

The user is always rendered on the left and the opponent on the right. The
opponent name defaults to `Opponent` and is editable inline. The opponent is
not required to have an account.

## Canonical action contract

```text
play     placements, word(s), score delta
exchange exchanged tile identities when known, draw count, score 0
pass     no board/rack change, score 0
resign   terminal event, actor, end reason
```

Opponent rack values remain unknown unless the user explicitly records them.
Opponent turns store observed placements and score, not invented rack state.

## State transitions

```text
setup → ongoing
ongoing → ongoing       play, exchange, pass
ongoing → completed     resign, pass threshold, empty bag + empty rack
completed → read-only
```

A scoring play resets the consecutive-pass counter. An explicit pass increments
it. Exchanges do not count as passes under this product rule.

## End-state contract

Store one of:

```text
resigned
pass_deadlock
empty_bag_and_rack
```

Record `ended_by`, `ended_at`, the final turn number, and a compact final result.
Normal settlement deducts the known user rack and credits that value to the
opponent. Resignation changes no score and awards the win to the other player.

## First player

Game setup must allow the user to choose whether `user` or `opponent` starts.
This is a compact board setup control, not a separate multi-step form. A future
tile-draw rule can be added without changing the stored role field.

## Acceptance criteria

- Public reference data and private user data have separate names and stores.
- A turn can be unambiguously classified as play, exchange, or pass.
- Resignation is terminal and is not treated as a board placement.
- Historical turns are immutable in the user-game flow.
- The current turn is distinguishable from the latest completed turn.
- The end reasons and pass-streak behavior are written into the API contract.

## Tests and artifacts

- Add a short shared TypeScript type contract in `shared/` only after review.
- Add transition examples to a focused reference document if examples exceed
  this phase's 200-line limit.
- Do not change runtime behavior in this phase.

## Non-goals

- No database migration.
- No route changes.
- No visual redesign.
- No automatic proof that no legal move exists.
- No tournament-specific resignation or forfeit rules.
