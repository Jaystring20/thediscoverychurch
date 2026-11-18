-- Review queue for new visitors who checked in at a service and have no
-- follow-up case yet. Admins assign a leader (creates a case) or dismiss them.

alter table public.follow_up_cases drop constraint if exists follow_up_cases_status_check;
alter table public.follow_up_cases
  add constraint follow_up_cases_status_check check (status in ('open', 'closed', 'dismissed'));

-- security_invoker makes the view follow the admin-only rules on the tables.
create or replace view public.visitor_review_queue
with (security_invoker = on) as
select
  v.id,
  v.full_name,
  v.phone,
  v.email,
  v.consent_messages,
  a.first_visit,
  a.last_visit,
  a.visits,
  (w.sent_at is not null) as welcome_sent,
  w.sent_at as welcome_sent_at
from public.visitors v
join (
  select visitor_id,
         min(checked_in_at) as first_visit,
         max(checked_in_at) as last_visit,
         count(*)::int as visits
  from public.attendance
  where visitor_id is not null
  group by visitor_id
) a on a.visitor_id = v.id
left join lateral (
  select m.sent_at
  from public.message_log m
  where m.visitor_id = v.id and m.template_key = 'checkin_welcome' and m.status = 'sent'
  order by m.sent_at desc
  limit 1
) w on true
where coalesce(v.group_tag, '') <> 'TEST'
  and not exists (select 1 from public.follow_up_cases c where c.visitor_id = v.id);

revoke all on public.visitor_review_queue from anon;
grant select on public.visitor_review_queue to authenticated;
