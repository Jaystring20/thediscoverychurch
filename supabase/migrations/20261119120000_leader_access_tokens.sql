-- Private links that let a leader open their own page without signing in.
-- Only the SHA-256 hash of each token is stored. A fresh link is created
-- every time a leader is emailed, and each one expires after 30 days.
-- No public access: only the leader-portal function (service role) and
-- admins can touch this table.

create table if not exists public.leader_access_tokens (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  token_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '30 days'),
  revoked_at timestamptz,
  last_used_at timestamptz
);

create index if not exists leader_access_tokens_profile_idx on public.leader_access_tokens (profile_id);

alter table public.leader_access_tokens enable row level security;

drop policy if exists "Admins manage leader access tokens" on public.leader_access_tokens;
create policy "Admins manage leader access tokens"
  on public.leader_access_tokens for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));
