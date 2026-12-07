# Add Previous and Next buttons for ongoing-game word placements

**Status** — Implemented and verified locally on `codex/ongoing-game-placement-cycling`.

## Mobile-first interaction

1. Tap **Analyze** and select a word from the current results. The analysis sheet closes and the selected placement appears on the board.
2. When the selected word has multiple placements, reuse the existing last-play strip for its preview and controls. Swap the strip's content as the analysis sheet closes.
3. Tap either arrow to see the tiles move to the next or previous position while the board stays visible. Update the placement count and score with the board. Wrap in both directions.
4. To switch from **JOINERS** to **REJOINS**, tap **Back to results** and choose **REJOINS** from the cached Analyze results. Use **Expand** there to jump directly to a placement. A table selection updates the same board preview and count.

## Mobile layout

Use the existing strip between **Your Turn** and the player score cards. The strip shows the last-play message on load, including when Analyze results are cached. An active preview with multiple placements uses that same space.

```text
On load                            While browsing
Your Turn                          Your Turn
Judor played PSOCID for 72 points  JOINERS · 72 pts  [‹] 2 of 5 [›]
Player scores                      Player scores
Scrabble board                     Scrabble board
```

Keep the strip at the same height in both states so the board and rack stay in place. Restore the last-play message when the preview is cleared or the turn advances. If the selected word has one placement, keep showing the last-play message.

If the full placement list is still loading, show the selected placement on the board and **Loading placements…** in the strip. Enable the arrows in the same space once the list is ready. Cached placements make the arrows ready as soon as the strip appears.

Use equal-size outlined buttons with dark chevrons, generous tap areas, and accessible names of **Previous placement** and **Next placement**. Keep the buttons in place as the score and count change. **Submit play** retains the strongest color in the screen hierarchy.

## Desktop layout

Keep the existing results flow. At desktop widths, show a compact **Preview** panel beside the **Last play** summary above the board. Use distinct labels so **Last play · POI · 43 pts** reads as a saved move and **Preview · JOINERS · 72 pts** reads as the current pending placement. The desktop layout can use its available width independently of the mobile row.

## Implementation scope

- Limit **Previous** and **Next** to placements of the selected word. Word selection stays in the existing results table, reached via **Back to results**.
- Enable cycling once valid Analyze results exist for the current board and rack and the player has selected a word with multiple placements. A valid cached result qualifies.
- Reuse the [placement loader and cache](../placement-query-lifecycle.md) behind **Expand** and the existing selection path through [GameAnalysisPanel](../../client/components/game/GameAnalysisPanel.tsx) and the [game's pending-move loader](../../client/pages/Game.tsx). Load placements for the selected word and dictionary when it is selected. Once ready, arrow taps use the loaded list and stage the placement locally.
- Keep the selected placement, score, pending board tiles, and rack in sync if loading fails or a move cannot be staged. Clear stale cycling state when the word, dictionary, board, or rack changes.
- Scope the controls to live ongoing games and preserve the standalone Analyzer, replay, scoring rules, and explicit turn submission. When the controls ship, record them in the [mobile board action map](../mobile-board-action-map.md).

## Acceptance

- On first load, the existing strip shows the last play. Selecting a word with multiple placements swaps the strip's contents without shifting the board or rack. Clearing the preview or advancing the turn restores the last-play message.
- On a small phone, select **JOINERS** and tap **Next** three times with the board in view throughout. Each tap moves the pending tiles to the expected coordinates and updates the score and count with no scrolling, reopening results, or network requests from arrow taps.
- **Previous** moves in the other direction and both arrows wrap. Touch and keyboard controls work, and a word with one placement has no arrows.
- The arrows keep **JOINERS** selected even when other words are available. Choose **REJOINS** through **Back to results** and verify the arrows now cycle **REJOINS** placements. Picking a placement via **Expand** updates the same pending preview and counter. The turn is saved only when the player explicitly submits it.

## Execution phases

- [x] Wire the selected word to the existing placement cache and the game's pending-move preview. Keep arrow taps local.
- [x] Add the mobile strip and desktop controls, verify cycling and reset behavior, and update the mobile board action map.

Browser verification covered phone and desktop layouts with a game fixture,
including stable mobile board position, both wrap directions, keyboard input,
cached word selection, and **Expand**. Arrow taps made no placement requests.
Type checking and 211 automated tests passed. The three OCR integration tests
require a Gemini API key.
