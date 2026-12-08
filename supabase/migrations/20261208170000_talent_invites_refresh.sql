-- Talent Pool: invite existing contacts once, and ask members to confirm their profile every 6 months.
create table if not exists public.talent_invites (
  email text primary key,
  sent_at timestamptz not null default now()
);
alter table public.talent_invites enable row level security;
create policy "Admins read invites" on public.talent_invites
  for select using (public.has_role(auth.uid(), 'admin'::app_role));

alter table public.talent_profiles
  add column if not exists confirmed_at timestamptz not null default now(),
  add column if not exists refresh_token uuid not null default gen_random_uuid(),
  add column if not exists refresh_sent_at timestamptz;
create unique index if not exists talent_profiles_refresh_token_idx on public.talent_profiles (refresh_token);
update public.talent_profiles set confirmed_at = coalesce(updated_at, created_at);

-- People we may invite: members, visitors who agreed to messages, and active newsletter subscribers,
-- minus anyone who unsubscribed anywhere, is already in the pool, or was already invited.
create or replace function public.talent_invite_candidates()
returns table (email text, name text)
language sql
stable
security definer
set search_path = public
as $$
  with raw as (
    select lower(trim(p.email)) as email, p.full_name as name from profiles p where p.email is not null
    union all
    select lower(trim(v.email)), v.full_name from visitors v
      where v.consent_messages and coalesce(v.status, '') <> 'unsubscribed'
        and coalesce(v.group_tag, '') <> 'TEST' and v.email is not null
    union all
    select lower(trim(n.email)), null from newsletter_subscribers n where n.is_active
  ),
  blocked as (
    select lower(trim(v.email)) as email from visitors v where v.status = 'unsubscribed' and v.email is not null
    union select lower(trim(n.email)) from newsletter_subscribers n where n.is_active = false
    union select lower(email) from talent_profiles
    union select email from talent_invites
  )
  select r.email, max(r.name) as name
  from raw r
  where r.email like '%_@_%._%' and r.email not in (select b.email from blocked b where b.email is not null)
  group by r.email
  order by r.email;
$$;
revoke all on function public.talent_invite_candidates() from public, anon, authenticated;
