create table if not exists public.players (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'setup' check (status in ('setup', 'ongoing', 'completed')),
  is_pinned boolean not null default false,
  dictionary text not null default 'TWL',
  opponent_name text not null default 'Opponent',
  first_player_id uuid references public.players(id) on delete set null,
  current_player_id uuid references public.players(id) on delete set null,
  board jsonb not null default '{}'::jsonb,
  bag jsonb not null default '[]'::jsonb,
  pass_streak integer not null default 0 check (pass_streak >= 0),
  ended_reason text check (ended_reason in ('resigned', 'pass_deadlock', 'empty_bag_and_rack')),
  ended_by uuid references public.players(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  ended_at timestamptz
);

create table if not exists public.game_players (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete cascade,
  role text not null check (role in ('user', 'opponent')),
  score integer not null default 0,
  rack jsonb,
  turn_order integer not null check (turn_order > 0),
  unique (game_id, role),
  unique (game_id, player_id)
);

create table if not exists public.turns (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games(id) on delete cascade,
  player_id uuid not null references public.players(id) on delete restrict,
  turn_number integer not null check (turn_number > 0),
  action_type text not null default 'play' check (action_type in ('play', 'exchange', 'pass')),
  move jsonb not null default '[]'::jsonb,
  words jsonb not null default '[]'::jsonb,
  score integer not null default 0,
  rack_before jsonb,
  rack_after jsonb,
  board_after jsonb not null default '{}'::jsonb,
  pass_streak_after integer not null default 0 check (pass_streak_after >= 0),
  created_at timestamptz not null default now(),
  unique (game_id, turn_number)
);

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
