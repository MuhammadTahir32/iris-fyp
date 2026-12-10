-- I.R.I.S. website forms: contact inquiries and the caregiver waitlist.
-- Only the `submit` Edge Function (service role) reads or writes these tables.
-- RLS is on with no policies, so the public anon key can do nothing with them.

create type public.inquiry_kind as enum ('investor', 'incubator', 'university', 'press', 'caregiver', 'other');

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind public.inquiry_kind not null,
  name text not null check (char_length(name) between 1 and 120),
  organisation text check (char_length(organisation) <= 160),
  email text not null check (char_length(email) between 3 and 254),
  message text not null check (char_length(message) between 10 and 4000),
  ip_hash text not null,          -- salted SHA-256 of the sender's IP, for rate limiting only
  handled boolean not null default false
);

create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique check (char_length(email) between 3 and 254),
  ip_hash text not null
);

create index inquiries_ip_recent on public.inquiries (ip_hash, created_at desc);
create index waitlist_ip_recent on public.waitlist (ip_hash, created_at desc);

alter table public.inquiries enable row level security;
alter table public.waitlist enable row level security;

-- Belt and braces: no table privileges for the public roles either.
revoke all on public.inquiries from anon, authenticated;
revoke all on public.waitlist from anon, authenticated;
