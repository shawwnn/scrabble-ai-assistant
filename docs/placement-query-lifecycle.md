# Placement query lifecycle

The Results tables load placement details when a user expands a word. In a
live game or Manual Board, selecting a word with multiple placements also starts this same
load for the board preview. The first Results render still uses summary data.

## What happens on expand

1. `SuggestionList` asks `loadWordPlacements` for the selected word.
2. The shared cache creates a deterministic key from board, rack, dictionary,
   word, and the invalid-board setting.
3. A completed result is returned immediately when that key is already cached.
4. An identical request already in progress shares the same Promise.
5. New requests wait in a small queue, with at most two placement requests
   running at once.

## What happens on close

Closing a row only hides its detail table. It does not delete the completed
result, so reopening the same word is fast and does not send another request.

## Cache size

The cache keeps the 20 most recently used completed results. This is an LRU
(Least Recently Used) limit. When result 21 is added, the oldest unused result
is removed. The DOM still renders only one expanded detail table at a time.

## Cancellation

When the analysis context changes or the Results component unmounts, queued and
active placement requests are cancelled with `AbortController`. A cancelled
request is ignored by the UI. Closing one row by itself does not cancel a
request, because that result may be reused immediately if the row is reopened.

This is client-side optimization. The server endpoint remains read-only and
deterministic; it does not mutate game or analysis data.

## Ongoing-game preview

A request shared by the live board can finish after the Results overlay closes.
The board applies the response only if that preview is still active. The arrows
stage moves from the loaded list. Returning to a cached word reuses its list.

## Manual Board preview

Manual Analyze now opens results on the same page: a Vaul drawer below `lg`
and a right sheet on desktop. `useManualAnalysis` owns the original summary,
its board/rack snapshot, and the active word/dictionary/placement. It uses
`loadWordPlacements(..., { keepAlive: true })` for a selected word, so closing
the results surface does not cancel the board's shared request. Expand uses
the same cache entry. Only selection/Expand can load placements; arrows use
the loaded list locally.

Each projection is rebuilt from the original analyzed snapshot, replacing
the previous preview rather than accumulating tiles. The selected move's
remaining rack is projected with it. Clear preview restores the snapshot.
Board/rack edits invalidate the session; rack order alone is cosmetic.
Explicit JSON/fixture loads and Clear board reset it immediately. Response
identity checks ignore late placement responses after selection, clearing,
edits, a new analysis, or unmount. Summary responses are also ignored if the
position changed or was explicitly reset while analysis was running.
