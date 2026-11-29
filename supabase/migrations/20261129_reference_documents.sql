create table if not exists public.reference_documents (
  kind text not null check (kind in ('fixture', 'gameplay')),
  document_id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (kind, document_id)
);

alter table public.reference_documents enable row level security;

revoke all on table public.reference_documents from anon, authenticated;
grant select, insert, update, delete on table public.reference_documents to service_role;

notify pgrst, 'reload schema';
