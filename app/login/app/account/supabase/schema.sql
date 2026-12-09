create table if not exists public.memories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists memories_user_id_idx
on public.memories(user_id);

alter table public.memories enable row level security;

create policy "Users can view their own memories"
on public.memories
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can create their own memories"
on public.memories
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Users can update their own memories"
on public.memories
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own memories"
on public.memories
for delete
to authenticated
using (auth.uid() = user_id);
