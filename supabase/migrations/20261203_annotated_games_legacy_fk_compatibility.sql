-- Existing projects may already have the prototype games.current_player
-- default and foreign key. The annotated-game API uses current_player_id.
-- Preserve the legacy column and values, but stop it from generating a random
-- UUID that fails the old foreign key on every new game insert.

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

notify pgrst, 'reload schema';
