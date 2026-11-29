-- Telegram bot for the 21 Days: each sign-up gets a private link code. Opening the bot
-- with that code connects the person's Telegram chat to their sign-up.
alter table public.prayer_commitments
  add column if not exists telegram_link_code text unique default replace(gen_random_uuid()::text, '-', '');
update public.prayer_commitments
  set telegram_link_code = replace(gen_random_uuid()::text, '-', '')
  where telegram_link_code is null;

-- One row per Telegram message sent, so a reminder never goes out twice.
create table if not exists public.prayer_telegram_log (
  key text primary key,
  commitment_id uuid references public.prayer_commitments(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.prayer_telegram_log enable row level security;
