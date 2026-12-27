-- Open Movies waitlist schema.
-- Run this in the Supabase SQL editor (or with `supabase db push`).

create extension if not exists pgcrypto;

create table if not exists public.waitlist_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'unsubscribed')),
  consent_updates boolean not null default false,
  confirm_token_hash text,
  confirm_expires_at timestamptz,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  launch_sent_at timestamptz,
  ip_hash text,
  ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists waitlist_subscribers_ip_created_idx
  on public.waitlist_subscribers (ip_hash, created_at);

create index if not exists waitlist_subscribers_status_idx
  on public.waitlist_subscribers (status, launch_sent_at);

-- Lock the table down: only the service role (used inside the Edge Function)
-- can read or write. The public anon key gets no access at all.
alter table public.waitlist_subscribers enable row level security;
alter table public.waitlist_subscribers force row level security;

revoke all on table public.waitlist_subscribers from anon, authenticated;
grant all on table public.waitlist_subscribers to service_role;
