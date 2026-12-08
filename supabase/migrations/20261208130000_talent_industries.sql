-- People can belong to more than one industry; industry keeps a readable joined copy.
alter table public.talent_profiles add column if not exists industries text[] not null default '{}';
update public.talent_profiles set industries = array[industry] where industries = '{}' and industry is not null and industry <> '';
