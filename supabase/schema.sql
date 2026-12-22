-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

create table if not exists public.contact_messages (
  id           bigint generated always as identity primary key,
  created_at   timestamptz not null default now(),
  name         text not null check (char_length(name) between 1 and 100),
  email        text not null check (char_length(email) <= 254),
  project_type text not null,
  message      text not null check (char_length(message) between 20 and 5000)
);

create table if not exists public.subscribers (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  email      text not null unique check (char_length(email) <= 254)
);

-- Lock both tables. With RLS on and no policies, the public (anon) key can't read or write anything.
-- Only the API routes can, because they use the service role key, which bypasses RLS.
alter table public.contact_messages enable row level security;
alter table public.subscribers      enable row level security;
