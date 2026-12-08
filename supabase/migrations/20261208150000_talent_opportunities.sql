-- Talent Pool phase 2: opportunities posted by admins, and who was matched / notified / interested.
create table if not exists public.talent_opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  organisation text,
  opportunity_type text not null,
  industries text[] not null default '{}',
  skills text[] not null default '{}',
  work_mode text,
  location text,
  description text not null default '',
  compensation text,
  deadline date,
  status text not null default 'draft' check (status in ('draft', 'open', 'closed', 'filled')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.talent_matches (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.talent_opportunities(id) on delete cascade,
  talent_id uuid not null references public.talent_profiles(id) on delete cascade,
  score integer not null default 0,
  status text not null default 'suggested'
    check (status in ('suggested', 'notified', 'interested', 'shortlisted', 'placed', 'declined')),
  token uuid not null default gen_random_uuid() unique,
  notified_at timestamptz,
  interested_at timestamptz,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (opportunity_id, talent_id)
);
create index if not exists talent_matches_talent_idx on public.talent_matches (talent_id);

alter table public.talent_opportunities enable row level security;
alter table public.talent_matches enable row level security;

-- Anyone can read open opportunities (the public board); admins manage everything.
create policy "Open opportunities are public" on public.talent_opportunities
  for select using (status = 'open');
create policy "Admins manage opportunities" on public.talent_opportunities
  for all using (public.has_role(auth.uid(), 'admin'::app_role)) with check (public.has_role(auth.uid(), 'admin'::app_role));
create policy "Admins manage matches" on public.talent_matches
  for all using (public.has_role(auth.uid(), 'admin'::app_role)) with check (public.has_role(auth.uid(), 'admin'::app_role));
