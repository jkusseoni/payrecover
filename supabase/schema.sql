-- Local development schema for PayRecover.
-- Apply against the local Supabase Postgres, e.g.:
--   docker exec -i supabase_db_<project> psql -U postgres -d postgres < supabase/schema.sql
-- (also run supabase/webhook_logs.sql for the webhook_logs table)
--
-- NOTE: In Supabase, RLS policies are NOT enough on their own — the anon /
-- authenticated roles also need table-level GRANTs. Tables created directly as
-- the postgres superuser do not get these grants automatically, so the app
-- would hit "permission denied for table ..." without the GRANT block below.

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null,
  name text,
  email text not null
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null,
  client_id uuid,
  amount numeric not null default 0,
  due_date date,
  status text not null default 'pending',
  payment_link text,
  payment_link_id text
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null,
  plan text,
  status text not null default 'inactive',
  current_period_end timestamptz
);

-- Row Level Security: each user only sees their own rows.
alter table public.clients enable row level security;
alter table public.invoices enable row level security;
alter table public.subscriptions enable row level security;

drop policy if exists "own clients" on public.clients;
create policy "own clients" on public.clients
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own invoices" on public.invoices;
create policy "own invoices" on public.invoices
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "own subscriptions" on public.subscriptions;
create policy "own subscriptions" on public.subscriptions
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Table-level grants (required in addition to RLS).
grant usage on schema public to anon, authenticated, service_role;
grant all on public.clients, public.invoices, public.subscriptions to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
