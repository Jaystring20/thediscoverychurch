-- Which program or list each person came from, plus read-only views that
-- group everyone into segments for the admin Contacts tab.
-- Already applied to the live project; kept here so the repo matches.

create table if not exists public.contact_sources (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid references public.visitors(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete cascade,
  program text not null,
  first_visit text,
  invited_by text,
  import_batch text not null,
  created_at timestamptz not null default now(),
  check (visitor_id is not null or profile_id is not null)
);

create index if not exists contact_sources_visitor_idx on public.contact_sources (visitor_id);
create index if not exists contact_sources_profile_idx on public.contact_sources (profile_id);
create index if not exists contact_sources_program_idx on public.contact_sources (program);
create index if not exists contact_sources_batch_idx on public.contact_sources (import_batch);

alter table public.contact_sources enable row level security;

drop policy if exists "Admins manage contact sources" on public.contact_sources;
create policy "Admins manage contact sources"
  on public.contact_sources for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- One row per person with the programs they came from and a segment.
-- security_invoker makes the views follow the admin-only rules on the tables.
create or replace view public.contact_overview
with (security_invoker = on) as
select
  v.id,
  v.full_name,
  v.phone,
  v.secondary_phone,
  v.email,
  v.status,
  v.consent_messages,
  v.source,
  v.group_tag,
  v.created_at,
  coalesce(cs.programs, '{}'::text[]) as programs,
  coalesce(cs.program_count, 0)::int as program_count,
  case
    when cs.programs && array['Discovery members list'] then 'Member list'
    when cs.programs && array[
      'First-timers Jul-Aug 2023', 'Spark Sunday 2.0 first-timers', 'Christmas Movie Date (first-timers)',
      'Anniversary first-timers', 'First-timers Jan 2025', 'First-timers Feb 2025',
      'First-timers Mar 2025', 'First-timers Apr 2025'
    ] then 'First-timer'
    when cs.programs && array[
      'Spark Sunday 2', 'Spark Sunday 3', 'Business & Career Fair 1.0', 'Christmas Movie Date (invited)',
      'Relationship Hangout', 'Future Force contacts', 'Future Force 2026 registration', 'Event registration Jun 2024'
    ] then 'Event attendee'
    when cs.programs && array['Louder 2024'] then 'Louder 2024 only'
    when cs.programs && array['Visitors master list 2023-2025'] then 'Master list only'
    when v.group_tag is not null then v.group_tag
    else 'Other'
  end as segment,
  (
    v.email is not null
    and v.email ~* '^[^@\s]+@[^@\s]+\.[a-z]{2,}$'
    and v.email !~* '\.(con|cmo|ocm|vom)$|\.co\.ul$|@gail\.|@gmial\.|@gamil\.|@yaho\.'
  ) as email_ok,
  (v.source = 'import 2026-11-17') as imported
from public.visitors v
left join (
  select visitor_id,
         array_agg(distinct program order by program) as programs,
         count(distinct program) as program_count
  from public.contact_sources
  where visitor_id is not null
  group by visitor_id
) cs on cs.visitor_id = v.id
where coalesce(v.group_tag, '') <> 'TEST';

create or replace view public.contact_program_counts
with (security_invoker = on) as
select program,
       count(distinct coalesce(visitor_id::text, profile_id::text))::int as people
from public.contact_sources
group by program;

revoke all on public.contact_overview from anon;
revoke all on public.contact_program_counts from anon;
grant select on public.contact_overview to authenticated;
grant select on public.contact_program_counts to authenticated;
