create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users view own profile"
on public.profiles;

create policy "Users view own profile"
on public.profiles
for select
using (auth.uid() = id);

drop policy if exists "Users create own profile"
on public.profiles;

create policy "Users create own profile"
on public.profiles
for insert
with check (auth.uid() = id);

drop policy if exists "Users update own profile"
on public.profiles;

create policy "Users update own profile"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

create index if not exists profiles_created_at_idx
on public.profiles(created_at);
