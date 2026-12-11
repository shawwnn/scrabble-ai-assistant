# Manual Board mobile UX audit

Audited December 8, 2026 on `/analyzer/manual`. The end point was seeing the suggested word, its score, its placement on the board, and the remaining rack.

## Mobile UI refresh

The refreshed screen uses the Ongoing Game tile rack and compact results. The bottom row keeps **Add rack**, **Analyze**, or **Results** within reach, with direct access to **Pick tile** and **Load JSON** while editing. Manual mobile refresh is a pull-down gesture from the top of the board surface, with a confirmation if a reload would lose work.

Placement cycling stays in one 44 px row immediately above the board, in the same spot as the strip in Photo 1. The row shows the word, score, previous arrow, placement count, and next arrow. Cycling updates the highlighted squares and remaining rack together. **Clear preview** restores the original position. A failed placement request offers **Retry** in the row.

| Refreshed board at 390 × 844 | Compact results at 320 × 568 | Placement cycling at 320 × 568 |
| --- | --- | --- |
| <img src="images/manual-board-mobile-audit/refreshed-board-390.png" width="220" alt="Refreshed Manual Board with seven letter tiles and the single-row mobile actions"> | <img src="images/manual-board-mobile-audit/refreshed-results-320.png" width="220" alt="Refreshed results with the word, score, coordinate, direction, and placement count in each compact row"> | <img src="images/manual-board-mobile-audit/refreshed-placement-320.png" width="220" alt="Manual Board preview with DEPAINT at 76 points, previous and next arrows around 1 of 14, highlighted tiles, remaining rack, Clear, and Results"> |

### Final checks

Compared the refresh with the five original reference images below. The two Manual Board screenshots show the previous layout, the two Ongoing Game screenshots show the shared patterns, and the mockup shows the proposed action row. Photo 1 supplied the reference for the placement strip above the board.

| Chrome touch viewport | Action row reachable | Results fit the width | Placement cycling and clear |
| --- | --- | --- | --- |
| 320 × 568 | Pass | Pass | Pass |
| 360 × 640 | Pass | Pass | Pass |
| 390 × 844 | Pass | Pass | Pass |
| 430 × 932 | Pass | Pass | Pass |
| 768 × 1024 | Pass | Pass | Pass |

Previous and next updated the board without moving it or sending another request. Both wrap directions passed at 320 × 568, and reopening **Results** restored the expanded word without running analysis again. Cycling through 12 placements for `PAINED` changed the points as expected and kept the remaining `T` visible. `QAT` with one legal placement showed **Only placement**. The recovery checks covered canceling Refresh, editing the original rack after a preview, retrying analysis and placement loading, retaining invalid JSON, confirming replacement and clearing, and handling fixture-load errors and empty results.

The rack editor passed at 320 × 330 with a focused input to approximate keyboard space. Native iOS and Android keyboard behavior remains unverified. Desktop Manual Board and Ongoing Game mobile results also passed regression checks. Type checking, the production build, and all 224 automated tests passed.

## Visual comparison with Ongoing Game

Use Ongoing Game as the mobile design reference for the rack, the single-row actions, the Board actions drawer, and the compact results. Manual Board can give the board more room because its top-level context is the position being analyzed.

The Manual Board drawer standard follows Photo 1. Every mobile drawer uses a content-sized white bottom panel with rounded top corners, a centered gray handle, and the board visible behind the dimmed backdrop. This includes Board actions, results, rack editing, Pick tile, Keyboard controls, Load JSON, and reviewed fixtures. The handle can be tapped or swiped down to return to the board.

**Original reference at 390 × 844.** Both screenshots use an empty board and the rack `PAINTED`. The Ongoing Game screenshot uses a local sample game.

| Manual Board before the refresh | Ongoing Game reference |
| --- | --- |
| <img src="images/manual-board-mobile-audit/manual-board.png" width="270" alt="Manual Board with a plain rack text field, an idle preview strip, and Menu, Load JSON, and Analyze board controls"> | <img src="images/manual-board-mobile-audit/ongoing-board.png" width="270" alt="Ongoing Game with score cards, Scrabble rack tiles, and a single row with Menu, Analyze, Submit, and Tile Bag"> |

**Results at 320 × 568.** The same move appears in both views. Ongoing Game puts `H2 Down`, `76 pts`, **Preview**, and the count of 14 placements on the first row.

| Manual Board before the refresh | Ongoing Game reference |
| --- | --- |
| <img src="images/manual-board-mobile-audit/manual-results.png" width="270" alt="Manual Board results with a horizontally clipped table showing word and points while placement details are off-screen"> | <img src="images/manual-board-mobile-audit/ongoing-results.png" width="270" alt="Ongoing Game results with compact rows showing word, coordinate, direction, score, Preview, and placement count"> |

### Analysis by UI area

| Area | What the comparison shows | Proposed Manual Board treatment |
| --- | --- | --- |
| Header and board | Both use the same 15 × 15 board. Manual Board spends 44 px on an idle preview instruction. Ongoing Game uses that space for live turn context and also shows score cards. | Put the title directly above the board when idle and use the compact status strip when a tile is selected or a move is previewed. Use a pull-down refresh gesture on mobile and confirm when there is work on the board. |
| Rack | A single text field is quick to paste into, but it reads like a form. Ongoing Game shows seven tile slots, letter values, and selection feedback. | Use the shared seven-slot rack directly below the board. Give **Edit rack** a visible affordance and open the standard Drawer that accepts typing or pasting. Show all seven slots on an empty rack and label the rack **Remaining rack** during a preview. |
| Action hierarchy | Ongoing Game uses a blue **Analyze** button, a green turn action, and small icon controls in one row. Manual Board clips the **Analyze board** label at 390 px. At 320 × 568, the Analyze button started below the fold in both screens. | Use the same button heights, icons, rounding, and short blue **Analyze** label. Reserve the green treatment for **Add rack** when the rack is empty. Keep the action row in view on short phones and account for the bottom safe area. Keep **Pick tile** and **Load JSON** one tap away when editing the position. |
| Menus and sheets | Ongoing Game opens **Board actions** in a phone drawer. Manual Board uses the same Drawer standard for Board actions and every mobile modal. | Use the phone drawer and **Return to board** pattern. Give the direct **Pick tile** action one picker for A–Z, blanks, and undo. Group fixtures and keyboard help under Menu; use pull-to-refresh for reloading. |
| Results | Ongoing Game fits each move inside a 284 px row, with a 44 × 44 px expand button. Manual Board's 629 px table sits in a 286 px scroller and needs two horizontal swipes to reach the far-right details. | Reuse the compact rows and default to points-first on phones. Keep the dictionary heading, the dedicated **Preview** action, and the visible placement count. Use the standard Drawer handle to dismiss results. |
| Placement preview | Manual Board already shows the word, score, and arrows above the board, but **Back to results** can fall off-screen. The rack still reads **Current rack** while it shows the remainder. | Show a distinct preview strip with word, points, and placement count. Highlight new tiles and keep the board steady while cycling. Use **Remaining rack** and keep **Results** and **Clear preview** together in the action row. Clearing restores the source position. |

Sources: [Ongoing Game board and rack](../client/pages/Game.tsx#L1893) · [Ongoing Game action row](../client/pages/Game.tsx#L2293) · [Compact results rows](../client/components/analyzer/SuggestionGroupTables.tsx#L428) · [Mobile board action map](mobile-board-action-map.md).

### Proposed Manual Board at 320 × 568

<img src="images/manual-board-mobile-audit/manual-board-proposal.png" width="280" alt="Static proposal with the board first, seven Scrabble tiles directly below it, an Edit rack link, and a visible bottom row with Menu, blue Analyze, Pick tile, and Load JSON">

The mockup shows the ready state. These are the proposed actions for the other states.

| State | Visible actions and feedback |
| --- | --- |
| Empty rack | **Add rack** opens the editor. **Pick tile** and **Load JSON** remain available for setup. |
| Ready | **Analyze** opens results. **Edit rack** lives at the rack. **Pick tile** and the clipboard shortcut sit in the action row. |
| Analyzing | **Analyzing…** replaces the analysis label. Keep the position and rack visible. Show a failed request next to **Retry**. |
| Previewing | **Results** restores the cached drawer. **Clear preview** restores the original board and rack. The highlighted placement and remaining rack update together when cycling. |
| No moves or no fixtures | Put the next step inside the open drawer. Offer **Edit rack** for no moves and **Load JSON** or **Open Fixture Lab** for no reviewed fixtures. |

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
4. **Make replacement explicit and preserve drafts.** **Clear board** cleared the tiles immediately. Pull-to-refresh now prompts before discarding a board, rack, or JSON draft. **Load JSON** applied a replacement board and rack together. Preview was optional and the success message was inside the drawer that closed. Invalid JSON preserved my text while the drawer stayed open. Closing and reopening it erased the draft. Preserve drafts across dismissal and offer review or undo when replacing existing work. [Clear board](../client/pages/AnalyzerManual.tsx#L264) · [JSON loader](../client/components/analyzer/JsonBoardLoader.tsx#L22) · [Refresh](../client/components/AppShell.tsx#L67)
5. **Offer recovery in the current view.** A failed analysis preserved the board and rack, and retry worked. A failed fixture load kept the selection, but its error appeared behind the open drawer. An empty fixture list showed disabled controls without a next action. The no-legal-moves result offered no edit action. A failed placement lookup preserved the preview, but retry required reopening results and selecting the same word. Put the recovery action beside each message. [Fixture flow](../client/pages/AnalyzerManual.tsx#L164) · [Empty results](../client/components/analyzer/AnalysisSuggestions.tsx#L89)

## Test coverage

- Chrome touch emulation at 320 × 568 and 390 × 844. The board and rack fit horizontally at 320 px. The results table required its own horizontal scrolling.
- Focused inputs at 320 × 330 to approximate reduced keyboard space. The rack and **Analyze board** were reachable, and **Load JSON** required scrolling inside the drawer. Native iOS and Android keyboard behavior remains unverified.
- Empty rack, invalid JSON, empty fixture list, and a rack with no legal moves. Simulated failures for analysis, fixture loading, and placement lookup exercised retry behavior. Manual Board holds the working position in memory, so this covered failures in analysis and loading.
