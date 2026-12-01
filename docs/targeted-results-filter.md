# Targeted results filter

## Purpose

The Results panel supports a display-only filter for a letter, an exact board square, or the combination of both. For example, `P` at `F6` shows every loaded move whose main word places `P` on `F6`, whether that is the first, middle, or last letter.

## UX placement

The filter row is always visible below the Results controls and above the dictionary sections. It uses `Letter`, `Target`, and `Filter`, with a removable active-filter summary. This keeps the control discoverable on mobile while remaining compact on tablet and desktop.

## Behavior

- Coordinates use human Scrabble notation `A1`–`O15`.
- Matching supports horizontal and vertical moves.
- The match is based on the complete main word, so an existing board tile at the target square also qualifies.
- A letter-only filter matches moves whose main word contains that letter.
- A target-only filter matches moves whose main word covers that square.
- When both fields are supplied, the letter must be placed on the target square.
- Filtering happens in the client against loaded suggestions; analysis, scoring, API requests, and move generation are unchanged.
- Invalid input is rejected with an inline message. Clearing the active summary restores all loaded moves.

The pure matching logic is covered by `client/lib/suggestion-filtering.spec.ts`.
