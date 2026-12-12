-- Repair legacy game_players rows whose nullable score column was never
-- initialized. Saved turn scores are authoritative for ongoing games.
alter table public.game_players
  add column if not exists score integer;

update public.game_players as players
set score = coalesce(
  (
    select sum(coalesce(turns.score, 0))
    from public.turns
    where turns.game_id = players.game_id
      and turns.player_id = players.player_id
  ),
  0
)
where players.score is null;

alter table public.game_players
  alter column score set default 0,
  alter column score set not null;

notify pgrst, 'reload schema';
