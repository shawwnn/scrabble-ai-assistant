-- Persist the owner's ongoing-game pins for projects that already applied the
-- annotated-games migrations before pinning was added.
alter table public.games
  add column if not exists is_pinned boolean not null default false;

update public.games
set is_pinned = coalesce(is_pinned, false)
where is_pinned is null;

notify pgrst, 'reload schema';
