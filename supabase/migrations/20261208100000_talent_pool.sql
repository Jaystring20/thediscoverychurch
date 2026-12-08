-- The Discovery Marketplace Talent Pool: one profile per email address.
create table if not exists public.talent_profiles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  visitor_id uuid references public.visitors(id) on delete set null,
  email text not null,
  full_name text not null,
  phone text not null,
  city text not null,
  country text not null,
  membership_status text not null,
  employment_status text not null,
  industry text not null,
  job_title text not null,
  years_experience text not null,
  skills text[] not null default '{}',
  pitch text not null,
  side_work text not null,
  opportunity_types text[] not null default '{}',
  work_modes text[] not null default '{}',
  linkedin_url text,
  portfolio_url text,
  cv_path text,
  endorser text,
  consent_directory boolean not null default false,
  consent_share boolean not null default false,
  status text not null default 'new' check (status in ('new', 'reviewed', 'active', 'placed', 'archived')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists talent_profiles_email_key on public.talent_profiles (lower(email));
create index if not exists talent_profiles_industry_idx on public.talent_profiles (industry);
create index if not exists talent_profiles_skills_idx on public.talent_profiles using gin (skills);

alter table public.talent_profiles enable row level security;
create policy "Admins manage talent profiles" on public.talent_profiles for all to authenticated
  using (public.has_role(auth.uid(), 'admin'::app_role))
  with check (public.has_role(auth.uid(), 'admin'::app_role));

-- CVs: private. Uploads go through signed upload links from the talent-signup function;
-- only admins can read them.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('talent-cvs', 'talent-cvs', false, 10485760,
  array['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;

create policy "Admins read talent CVs" on storage.objects for select to authenticated
  using (bucket_id = 'talent-cvs' and public.has_role(auth.uid(), 'admin'::app_role));
