# Targeted results filter

## Purpose

The Results panel supports a display-only filter for a letter on an exact board square. For example, `P` at `F6` shows every loaded move whose main word places `P` on `F6`, whether that is the first, middle, or last letter.

## UX placement

Option A is implemented: the filter row is always visible below the Results controls and above the dictionary sections. It uses `Letter`, `Target`, and `Apply`, with a removable active-filter summary. This keeps the control discoverable on mobile while remaining compact on tablet and desktop.

## Behavior

- Coordinates use human Scrabble notation `A1`–`O15`.
- Matching supports horizontal and vertical moves.
- The match is based on the complete main word, so an existing board tile at the target square also qualifies.
- Filtering happens in the client against loaded suggestions; analysis, scoring, API requests, and move generation are unchanged.
- Invalid input is rejected with an inline message. Clearing the active summary restores all loaded moves.

The pure matching logic is covered by `client/lib/suggestion-filtering.spec.ts`.
