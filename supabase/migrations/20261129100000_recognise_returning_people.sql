-- Recognise people who have been here before, so nobody registers twice.
--  * find a returning visitor by phone number at check-in
--  * link visitor records to the member (account) they belong to, now and whenever a
--    new member joins, carrying their check-in history over
--  * the new-visitor review queue only lists first-time visitors (exactly one check-in)

create or replace function public.find_visitor_by_phone(digits text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id from public.visitors
  where length(digits) >= 10
    and phone is not null
    and right(regexp_replace(phone, '\D', '', 'g'), 10) = digits
    and coalesce(group_tag, '') <> 'TEST'
  order by created_at asc
  limit 1;
$$;

revoke all on function public.find_visitor_by_phone(text) from public, anon, authenticated;
grant execute on function public.find_visitor_by_phone(text) to service_role;

-- Link the visitor records that belong to members.
update public.visitors v
set profile_id = p.id
from public.profiles p
where v.profile_id is null
  and coalesce(v.group_tag, '') <> 'TEST'
  and (
    (v.email is not null and lower(p.email) = lower(v.email))
    or (
      length(regexp_replace(coalesce(v.phone, ''), '\D', '', 'g')) >= 10
      and right(regexp_replace(coalesce(p.phone, ''), '\D', '', 'g'), 10) = right(regexp_replace(v.phone, '\D', '', 'g'), 10)
    )
  );

-- When someone creates an account, link their earlier visitor records and carry their
-- check-in history over. Never blocks a sign-up if anything goes wrong.
create or replace function public.link_visitors_to_new_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  begin
    update public.visitors v
    set profile_id = new.id
    where v.profile_id is null
      and coalesce(v.group_tag, '') <> 'TEST'
      and (
        (new.email is not null and v.email is not null and lower(v.email) = lower(new.email))
        or (
          length(regexp_replace(coalesce(new.phone, ''), '\D', '', 'g')) >= 10
          and right(regexp_replace(coalesce(v.phone, ''), '\D', '', 'g'), 10) = right(regexp_replace(new.phone, '\D', '', 'g'), 10)
        )
      );

    update public.attendance a
    set profile_id = new.id, visitor_id = null
    where a.visitor_id in (select id from public.visitors where profile_id = new.id)
      and not exists (
        select 1 from public.attendance a2 where a2.service_id = a.service_id and a2.profile_id = new.id
      );
  exception when others then
    null;
  end;
  return new;
end;
$$;

drop trigger if exists link_visitors_after_profile_insert on public.profiles;
create trigger link_visitors_after_profile_insert
  after insert on public.profiles
  for each row execute function public.link_visitors_to_new_profile();

-- The review queue: first-time visitors only, not yet linked to a member.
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
  and v.profile_id is null
  and a.visits = 1
  and not exists (select 1 from public.follow_up_cases c where c.visitor_id = v.id);

revoke all on public.visitor_review_queue from anon;
grant select on public.visitor_review_queue to authenticated;
