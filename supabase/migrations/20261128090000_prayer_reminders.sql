-- Email reminders for the 21 Days: record whether each person agreed to reminders
-- (members were not having their consent saved), and expose it in the admin view.

alter table public.prayer_commitments add column if not exists consent boolean not null default false;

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
  )::int as nights_so_far,
  c.consent
from public.prayer_commitments c;

revoke all on public.prayer_commitment_overview from anon;
grant select on public.prayer_commitment_overview to authenticated;
