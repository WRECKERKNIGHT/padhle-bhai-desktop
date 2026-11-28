create table if not exists public.adda_rooms (
  code text primary key,
  name text not null check (char_length(name) between 1 and 32),
  intent text not null default '' check (char_length(intent) <= 80),
  goal integer not null default 3 check (goal between 1 and 10),
  session_minutes integer not null default 50 check (session_minutes between 15 and 180),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.adda_rooms enable row level security;

drop policy if exists "adda_rooms_read" on public.adda_rooms;
create policy "adda_rooms_read" on public.adda_rooms
  for select to authenticated
  using (true);

drop policy if exists "adda_rooms_insert_own" on public.adda_rooms;
create policy "adda_rooms_insert_own" on public.adda_rooms
  for insert to authenticated
  with check (auth.uid() = created_by);

drop policy if exists "adda_rooms_update_own" on public.adda_rooms;
create policy "adda_rooms_update_own" on public.adda_rooms
  for update to authenticated
  using (auth.uid() = created_by)
  with check (auth.uid() = created_by);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'adda_rooms'
  ) then
    alter publication supabase_realtime add table public.adda_rooms;
  end if;
end $$;
