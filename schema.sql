create extension if not exists pgcrypto;

create table if not exists public.bank_accounts (
  id uuid primary key default gen_random_uuid(),
  account_holder_name text not null,
  bank_name text not null,
  account_number text not null,
  routing_number text not null,
  account_type text not null,
  country text not null,
  created_at timestamptz not null default now()
);

alter table public.bank_accounts enable row level security;

create policy if not exists "Allow service role full access"
on public.bank_accounts
for all
using (true)
with check (true);
