# Annotated Games User Stories

## Status

Documented for the implementation consolidated into `main` from
`feature/annotated-games-replay-plan`.

These stories complement the phase plans. The phase documents remain the source
for implementation sequencing, API contracts, and technical acceptance criteria.

## US-01 — Review public reference games

As a visitor, I want to open Reference Games without signing in so that I can
review development/reference records turn by turn.

Acceptance:

- `/analyzer/references` is publicly accessible.
- Previous/Next and left/right navigation work.
- Reference records never appear in private Ongoing Games or Game History.

## US-02 — Start a board-first game

As an authenticated user, I want to start on the board with compact setup
controls so that I can begin annotation without a multi-page wizard.

Acceptance:

- The opponent defaults to `Opponent` and can be renamed inline.
- I can choose whether I or the opponent starts.
- Starting the game creates a private game and opens its board.
- I remain on the left and the opponent remains on the right.

## US-03 — Resume an ongoing game

As an authenticated user, I want to see and reopen only my ongoing games so
that I can continue an unfinished annotation later.

Acceptance:

- `/games` lists only owner-scoped ongoing games.
- Refreshing a game restores its server-backed board, rack, actor, and turns.
- The current actor is clearly indicated.

## US-04 — Record my play

As the user annotating my own turn, I want to place rack tiles and submit once
so that the move, score, replacements, and next actor are saved together.

Acceptance:

- The server validates board geometry and dictionary words.
- The client cannot choose the final score.
- One accepted play creates one ordered turn with a board snapshot.

## US-05 — Record an observed opponent play

As an annotator, I want to place the opponent's observed tiles so that I can
reconstruct the game without pretending to know the opponent's rack.

Acceptance:

- The opponent rack remains unknown unless explicitly observed by the user.
- Observed placements, words, score, and board snapshot are saved.
- The system does not infer hidden opponent tiles.

## US-06 — Pass or exchange a turn

As the current annotator, I want Pass and Exchange beside Submit Play so that
each decision records exactly one turn.

Acceptance:

- Pass keeps board and racks unchanged and increments the pass streak.
- Exchange selects one or more tiles, requires the configured bag rule, and
  records zero score.
- A scoring play resets the pass streak.
- There is no separate Save Turn button.

## US-07 — End a game safely

As the annotator, I want explicit ending behavior so that completed games are
not accidentally modified.

Acceptance:

- Resign requires confirmation and records `resigned`.
- The fourth alternating pass warns before recording `pass_deadlock`.
- An empty bag plus an empty acting rack records `empty_bag_and_rack`.
- Normal endings settle known unplayed tiles and display the true final winner.
- Resignation preserves current scores and awards the win to the other player.
- Completed games reject new actions.

## US-08 — Replay ongoing and completed games

As the user, I want to move through saved turns so that I can inspect any board
state without changing the game.

Acceptance:

- Previous/Next and left/right keys navigate stored snapshots.
- Historical state shows a read-only notice.
- Ongoing games show **Return to current turn**.
- Completed games show **Go to latest turn**.
- Historical action controls stay visible but disabled.

## US-09 — Keep private games private

As an authenticated user, I want my ongoing and completed games to be private
so that another account cannot inspect or mutate my annotations.

Acceptance:

- Private game endpoints require authentication and owner authorization.
- `/history` lists only the current user's completed games.
- A different user's game ID returns not found or an equivalent safe denial.

## Traceability

| Stories      | Implementation phases |
| ------------ | --------------------- |
| US-01        | 02–03                 |
| US-02        | 04–05                 |
| US-03, US-09 | 04, 07                |
| US-04–US-07  | 06                    |
| US-08        | 02, 07                |
