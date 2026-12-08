# Manual Board mobile UX audit

Audited December 8, 2026 on `/analyzer/manual`. The end point was seeing the suggested word, its score, its placement on the board, and the remaining rack.

## Flow counts

The test used an empty board and a seven-letter rack at 320 × 568. One text entry means entering the contents of one field. Each deliberate swipe counts as one scroll.

| Flow | Taps | Text entries | Required scrolls | Waits |
| --- | ---: | ---: | --- | --- |
| App home → open navigation → Manual Board → enter rack → analyze → preview first word | 5 | 1 | 1 vertical | 1 analysis |
| Manual Board → enter rack → analyze → preview first word | 3 | 1 | 1 vertical | 1 analysis |

The first word was tappable when results opened. Cycling through alternatives required one additional placement lookup. Subsequent arrow taps used the loaded placements.

## Findings

1. **Protect the original position during preview.** I previewed `DEPAINT` and replaced the rack with `ABC`. All seven preview tiles stayed on the board and **Clear preview** disappeared. Keep the preview separate from the editable board and rack so an edit cannot commit the suggested move. [Preview state](../client/hooks/useManualAnalysis.ts#L45)
2. **Make the first board action easy to reach.** At 320 × 568, **Analyze board** starts mostly below the viewport. A swipe beginning on the board did nothing, while a swipe from the gutter reached the button. An empty rack produced an error below the controls and left the rack unfocused. Enter in the rack field did nothing. Placing the first existing board tile took seven taps through **Pick a tile**, or five through **Letter palette**. Give the rack a direct analysis action, focus it on an empty-rack error, and make one tile picker reachable from the board. [Manual Board](../client/pages/AnalyzerManual.tsx#L324) · [Board touch behavior](../client/components/ScrabbleBoard.tsx#L99)
3. **Keep move details together.** The results table measured 629 px inside a 286 px viewport. Two horizontal swipes reached the far-right details, including placement count. The expand control measured 28 × 28 px. Use the existing compact results layout so the word, score, square, direction, and alternatives fit together. Keep **Back to results** reachable from the preview. [Manual results](../client/pages/AnalyzerManual.tsx#L293) · [Results table](../client/components/analyzer/SuggestionGroupTables.tsx#L150)
4. **Make replacement explicit and preserve drafts.** **Clear board** cleared the tiles immediately. **Refresh app** wiped the board and rack. **Load JSON** applied a replacement board and rack together. Preview was optional and the success message was inside the sheet that closed. Invalid JSON preserved my text while the sheet stayed open. Closing and reopening it erased the draft. Preserve drafts across dismissal and offer review or undo when replacing existing work. [Clear board](../client/pages/AnalyzerManual.tsx#L264) · [JSON loader](../client/components/analyzer/JsonBoardLoader.tsx#L22) · [Refresh](../client/components/AppShell.tsx#L67)
5. **Offer recovery in the current view.** A failed analysis preserved the board and rack, and retry worked. A failed fixture load kept the selection, but its error appeared behind the open sheet. An empty fixture list showed disabled controls without a next action. The no-legal-moves result offered no edit action. A failed placement lookup preserved the preview, but retry required reopening results and selecting the same word. Put the recovery action beside each message. [Fixture flow](../client/pages/AnalyzerManual.tsx#L164) · [Empty results](../client/components/analyzer/AnalysisSuggestions.tsx#L89)

## Test coverage

- Chrome touch emulation at 320 × 568 and 390 × 844. The board and rack fit horizontally at 320 px. The results table required its own horizontal scrolling.
- Focused inputs at 320 × 330 to approximate reduced keyboard space. The rack and **Analyze board** were reachable, and **Load JSON** required scrolling inside the sheet. Native iOS and Android keyboard behavior remains unverified.
- Empty rack, invalid JSON, empty fixture list, and a rack with no legal moves. Simulated failures for analysis, fixture loading, and placement lookup exercised retry behavior. Manual Board holds the working position in memory, so this covered failures in analysis and loading.
