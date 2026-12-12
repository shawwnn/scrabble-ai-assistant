-- The persisted bag is an unseen inventory and may still contain hidden
-- opponent tiles. Keep a separate user-confirmed flag for the physical bag so
-- those unseen tiles cannot be offered as replacements after the real bag is
-- empty.
alter table public.games
  add column if not exists bag_empty_confirmed boolean not null default false;

notify pgrst, 'reload schema';
