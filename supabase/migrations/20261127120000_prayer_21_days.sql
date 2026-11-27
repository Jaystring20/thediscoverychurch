-- 21 Days Fasting & Prayer (30 Nov to 20 Dec 2026), phase 1:
--  * people say which nights they can join (prayer_commitments)
--  * every prayer night is a service, so the normal check-in link, the Service Day
--    tab and attendance all work for it
--  * an admin view with attendance per person
--  * the event listing itself

create table if not exists public.prayer_commitments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  visitor_id uuid references public.visitors(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  -- Weekday numbers the person can join: 1 = Monday ... 6 = Saturday, 0 = Sunday services.
  available_days smallint[] not null default '{}',
  reminder_channel text not null default 'telegram' check (reminder_channel in ('telegram', 'email')),
  telegram_chat_id bigint,
  status text not null default 'active' check (status in ('active', 'paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists prayer_commitments_email_idx on public.prayer_commitments (lower(email));

alter table public.prayer_commitments enable row level security;

drop policy if exists "Admins manage prayer commitments" on public.prayer_commitments;
create policy "Admins manage prayer commitments"
  on public.prayer_commitments for all
  to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- One row per person with how many nights they attended. Prayer nights are the
-- services whose title starts with "Fasting & Prayer".
create or replace view public.prayer_commitment_overview
with (security_invoker = on) as
select
  c.id,
  c.full_name,
  c.email,
  c.phone,
  c.available_days,
  c.reminder_channel,
  c.status,
  c.created_at,
  c.profile_id,
  c.visitor_id,
  (
    select count(*) from public.attendance a
    join public.services s on s.id = a.service_id
    where s.title like 'Fasting & Prayer%'
      and ((c.profile_id is not null and a.profile_id = c.profile_id)
        or (c.visitor_id is not null and a.visitor_id = c.visitor_id))
  )::int as nights_attended,
  (
    select max(a.checked_in_at) from public.attendance a
    join public.services s on s.id = a.service_id
    where s.title like 'Fasting & Prayer%'
      and ((c.profile_id is not null and a.profile_id = c.profile_id)
        or (c.visitor_id is not null and a.visitor_id = c.visitor_id))
  ) as last_attended,
  (
    select count(*) from (
      select s2.id from public.services s2
      where s2.title like 'Fasting & Prayer%' and s2.starts_at < now()
      order by s2.starts_at desc limit 2
    ) p
    where exists (
      select 1 from public.attendance a2
      where a2.service_id = p.id
        and ((c.profile_id is not null and a2.profile_id = c.profile_id)
          or (c.visitor_id is not null and a2.visitor_id = c.visitor_id))
    )
  )::int as attended_last_two,
  (
    select count(*) from public.services s3
    where s3.title like 'Fasting & Prayer%' and s3.starts_at < now()
  )::int as nights_so_far
from public.prayer_commitments c;

revoke all on public.prayer_commitment_overview from anon;
grant select on public.prayer_commitment_overview to authenticated;

-- The prayer nights: Monday to Saturday for three weeks. Sundays are the normal
-- Sunday services. Monday to Friday 8:00 to 9:00 pm, Saturday 6:00 to 7:00 pm,
-- Lagos time.
insert into public.services (title, service_type, branch_id, starts_at, ends_at)
select
  'Fasting & Prayer, Day ' || (d::date - date '2026-11-29'),
  'event',
  'cc0392f7-112d-48c1-9d56-3c0816b4d828',
  ((d::date + case when extract(dow from d) = 6 then time '18:00' else time '20:00' end) at time zone 'Africa/Lagos'),
  ((d::date + case when extract(dow from d) = 6 then time '19:00' else time '21:00' end) at time zone 'Africa/Lagos')
from generate_series(date '2026-11-30', date '2026-12-20', interval '1 day') as d
where extract(dow from d) <> 0
  and not exists (
    select 1 from public.services s where s.title = 'Fasting & Prayer, Day ' || (d::date - date '2026-11-29')
  );

insert into public.events (title, description, branch_id, event_type, location, start_date, end_date, image_url, livestream_url, registration_url, is_featured)
select
  '21 Days Fasting & Prayer: Endued With Power',
  E'Join The Discovery for 21 days of fasting and prayer, 30 November to 20 December 2026.\n\nPrayer sessions (Lagos time):\n- Monday to Friday: 8:00 pm to 9:00 pm\n- Saturday: 6:00 pm to 7:00 pm\n- Sunday: the Sunday services\n\nHost: Pst. Elijah. With Pst. Femi (Discovery Ekiti), Pst. Sam Ayo Oyebamiji (Discovery Bodija), Bro. Ifeanyi Akanegbu and Pst. Oluwamayowa Akinpelu (Discovery Ringroad).\n\nThe sessions hold on Telegram: t.me/TheDiscoverySound. Tell us which nights you can join, so we can stay with you through the 21 days.',
  'cc0392f7-112d-48c1-9d56-3c0816b4d828',
  'virtual',
  'Online, on Telegram (t.me/TheDiscoverySound)',
  timestamptz '2026-11-30 20:00:00+01',
  timestamptz '2026-12-20 21:00:00+01',
  'https://www.thediscoverylagos.org/21-days-fasting-prayer.jpg',
  'https://t.me/TheDiscoverySound',
  'https://www.thediscoverylagos.org/21-days',
  true
where not exists (select 1 from public.events where title = '21 Days Fasting & Prayer: Endued With Power');
