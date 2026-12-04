-- Upgrade the original prototype tables in place without deleting captured data.
-- Fresh projects already have these columns from 20261202_annotated_games.sql.

alter table public.players
  add column if not exists owner_id uuid references auth.users(id) on delete cascade;

alter table public.games
  add column if not exists owner_id uuid references auth.users(id) on delete cascade,
  add column if not exists is_pinned boolean not null default false,
  add column if not exists opponent_name text default 'Opponent',
  add column if not exists first_player_id uuid,
  add column if not exists current_player_id uuid,
  add column if not exists pass_streak integer default 0,
  add column if not exists ended_reason text,
  add column if not exists ended_by uuid,
  add column if not exists ended_at timestamptz,
  add column if not exists updated_at timestamptz default now();

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'games'
      and column_name = 'current_player'
  ) then
    update public.games
    set current_player_id = current_player
    where current_player_id is null;
  end if;
end;
$$;

-- The prototype used games.current_player as its source of truth. The
-- annotated-game API uses current_player_id instead. Keep the legacy column
-- and captured values, but remove its random UUID default and any old FK so a
-- new game does not fail before current_player_id can be written.
do $$
declare
  constraint_name text;
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'games'
      and column_name = 'current_player'
  ) then
    execute 'alter table public.games alter column current_player drop default';

    for constraint_name in
      select constraints.conname
      from pg_constraint as constraints
      join pg_attribute as attributes
        on attributes.attrelid = constraints.conrelid
       and attributes.attnum = any(constraints.conkey)
      where constraints.conrelid = 'public.games'::regclass
        and constraints.contype = 'f'
        and attributes.attname = 'current_player'
    loop
      execute format(
        'alter table public.games drop constraint if exists %I',
        constraint_name
      );
    end loop;
  end if;
end;
$$;

update public.games
set opponent_name = coalesce(opponent_name, 'Opponent'),
    is_pinned = coalesce(is_pinned, false),
    pass_streak = coalesce(pass_streak, 0),
    updated_at = coalesce(updated_at, created_at, now());

alter table public.game_players
  add column if not exists role text;

update public.game_players
set role = case when turn_order = 1 then 'user' else 'opponent' end
where role is null;

alter table public.turns
  add column if not exists turn_number integer,
  add column if not exists action_type text default 'play',
  add column if not exists pass_streak_after integer default 0;

with numbered_turns as (
  select
    id,
    row_number() over (partition by game_id order by created_at, id) as number
  from public.turns
)
update public.turns as turns
set turn_number = numbered_turns.number
from numbered_turns
where turns.id = numbered_turns.id
  and turns.turn_number is null;

update public.turns
set action_type = coalesce(action_type, 'play'),
    pass_streak_after = coalesce(pass_streak_after, 0);

create index if not exists games_owner_status_updated_idx
  on public.games (owner_id, status, updated_at desc);

create index if not exists turns_game_turn_idx
  on public.turns (game_id, turn_number desc);

alter table public.players enable row level security;
alter table public.games enable row level security;
alter table public.game_players enable row level security;
alter table public.turns enable row level security;

revoke all on table public.players, public.games, public.game_players, public.turns from anon;
grant select, insert, update on table public.players, public.games, public.game_players, public.turns to authenticated;

drop policy if exists "players are private to their owner" on public.players;
create policy "players are private to their owner"
  on public.players for all
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "games are private to their owner" on public.games;
create policy "games are private to their owner"
  on public.games for all
  to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

drop policy if exists "game players follow game ownership" on public.game_players;
create policy "game players follow game ownership"
  on public.game_players for all
  to authenticated
  using (exists (
    select 1 from public.games
    where games.id = game_players.game_id
      and games.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.games
    where games.id = game_players.game_id
      and games.owner_id = auth.uid()
  ));

drop policy if exists "turns follow game ownership" on public.turns;
create policy "turns follow game ownership"
  on public.turns for all
  to authenticated
  using (exists (
    select 1 from public.games
    where games.id = turns.game_id
      and games.owner_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.games
    where games.id = turns.game_id
      and games.owner_id = auth.uid()
  ));

notify pgrst, 'reload schema';
