# Foresight fixture instructions

Use one *-board.json file for each Foresight position.

- Keep the current board in root-level occupied_tiles coordinates.
- Keep the current rack in root-level rack.
- Keep is_foresight: true and reviewed: false at the root.
- Preserve the existing fixture fields: board, words, last_active_word,
  and user_suggested_best_word.
- Add the training record under foresight with:
  board_coordinates, current_rack, submitted_play, rack_before,
  rack_after, reason, favorable_tile_draws, and after.
- Every favorable_tile_draws entry must name the specific tile or tiles and
  include a connected play_from_favorable_tile_draw with exact coordinates.
- Set reviewed to true only after the board, rack, play, and Foresight
  continuation have been checked.
