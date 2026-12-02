# Targeted results filter

## TL;DR

The move filter narrows the list of moves that has already been loaded; it does not search for new moves. If a valid move is not in the current list because there are many possible moves, the filter cannot find it. Select **Show more moves** before filtering to load additional results. After changing the filter fields, press **Filter** to apply the new values. To look for moves that use a specific board tile, enter both its letter and square.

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

## Expected limitation (not an error)

The filter does not search the entire dictionary or generate new moves. It only checks the moves currently shown by the analyzer. When there are many possible moves, some valid moves may not be included in the first list, so filtering that list will not find them. Use **Show more moves** first when you need a broader search.

Changing the letter or target fields only edits the pending filter. The new filter becomes active after **Filter** is pressed; the active label shows the filter currently being used.

The filter also assumes that the visible results payload belongs to the current rack and board. It cannot repair stale results from an older cached app build or recover from a failed image-analysis request. If the visible rack and move tiles disagree, refresh the app and reanalyze, or use **Edit position** / the manual board workflow.

The pure matching logic is covered by `client/lib/suggestion-filtering.spec.ts`.
