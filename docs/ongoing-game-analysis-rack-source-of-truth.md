# Type tiles on mobile during game annotation

**Status** — Implemented

## User story

As a player annotating a real Scrabble game on my phone, I want to type the
letters I drew or saw played in one go so I can record each turn without
dragging tiles from the bag to the rack one at a time.

## Mobile flow

Tap the keyboard icon labeled **Type tiles** at the end of the mobile action
bar. A bottom sheet opens with one text field, a horizontal rack preview, and
a context-specific primary action.
Accept pasted or typed letters, repeated letters, and `?` for a blank. Keep the seven-slot rack
directly below the board. **Use these tiles** updates the rack and returns to
the same turn so I can place or analyze the move. **Submit play** records the
move.

| When | What the input does |
| --- | --- |
| **My turn** | Add the letters I drew to the open rack slots. Match each letter to a distinct tile in the game's inventory. If the bag data is unavailable, say so. If the last `E` is already accounted for, show **No E tiles left in the bag** beside the field. Keep my entry editable and save the rack only when the selection is valid. The sheet identifies **Your turn** / **Your rack** and uses **Use these tiles**. |
| **Opponent's turn** | Use the letters I actually saw as a temporary rack. Four letters are enough for **JOIN**. Check the loaded inventory as I type. Flag unmatched letters for review and keep them editable. The sheet identifies **Opponent’s turn** / **Opponent’s played tiles** and uses **Continue to placement**. On **Submit play**, recheck the tiles used on the board against the server's current inventory and deduct only those tiles. |
| **After my play** | Reuse the input for the replacement tiles I actually drew. Allow a short rack when the bag runs out, including on later turns. |

The current player determines the input mode on every turn. If the opponent
opens with **JOIN**, I type those four letters, place them through the center,
and submit the move. The next turn uses my rack. If I open, I enter my own
rack first and the opponent mode becomes available after I save my play.

## Inventory and analysis

- Use the game data already loaded on the phone for immediate feedback. The
  server checks the latest inventory when saving my rack or submitting a
  play. If the game changed, refresh the inventory and keep the typed draft
  tied to its original turn.
- The game's inventory tracks unseen tiles, including tiles that may be in
  the opponent's hidden rack. Each matched letter keeps its physical tile ID.
  Only matched tiles are available for placement and **Analyze**. Resolve
  any mismatch affecting the submitted play before recording it.
- **Analyze** reads the working rack and pending board tiles. Sort the
  analysis letters so reordering the rack keeps valid results. The Manual
  Analyzer continues to accept a free-form rack for hypothetical positions.
- **Previous / Next turn** review saved moves. **Previous / Next placement**
  cycle through placements for the selected analysis result. **Type tiles**
  is available on the live turn.

See the [mobile board action map](mobile-board-action-map.md) for action
placement and return paths.
