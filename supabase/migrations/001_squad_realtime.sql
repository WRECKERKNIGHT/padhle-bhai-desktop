create table if not exists public.squad_members (
  id uuid primary key default gen_random_uuid(),
  squad_code text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  member_name text not null check (char_length(member_name) between 1 and 24),
  created_at timestamptz not null default now(),
  unique (squad_code, user_id)
);

alter table public.squad_members add column if not exists squad_code text;
alter table public.squad_members add column if not exists member_name text;
alter table public.squad_members add column if not exists created_at timestamptz not null default now();

do $$
begin
  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'squad_members'
      and column_name = 'squad_id'
  ) then
    execute 'update public.squad_members set squad_code = squad_id::text where squad_code is null';
  end if;
end $$;

update public.squad_members
set member_name = case
  when btrim(coalesce(member_name, '')) = '' then 'Bhai'
  else left(member_name, 24)
end
where member_name is null
  or btrim(member_name) = ''
  or char_length(member_name) > 24;

alter table public.squad_members alter column squad_code set not null;
alter table public.squad_members alter column member_name set not null;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.squad_members'::regclass
      and conname = 'squad_members_member_name_check'
  ) then
    alter table public.squad_members
      add constraint squad_members_member_name_check
      check (char_length(member_name) between 1 and 24);
  end if;

  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.squad_members'::regclass
      and conname = 'squad_members_squad_code_user_id_key'
  ) then
    alter table public.squad_members
      add constraint squad_members_squad_code_user_id_key
      unique (squad_code, user_id);
  end if;
end $$;

create table if not exists public.squad_messages (
  id uuid primary key default gen_random_uuid(),
  squad_code text not null,
  member_id text not null,
  member_name text not null check (char_length(member_name) between 1 and 24),
  body text not null check (char_length(body) between 1 and 500),
  kind text not null default 'text' check (kind in ('text', 'system')),
  created_at timestamptz not null default now()
);

create index if not exists squad_messages_squad_code_created_at_idx
  on public.squad_messages (squad_code, created_at);

create index if not exists squad_members_squad_code_idx
  on public.squad_members (squad_code);

alter table public.squad_members enable row level security;
alter table public.squad_messages enable row level security;

drop policy if exists "squad_members_read" on public.squad_members;

drop policy if exists "members can view room roster" on public.squad_members;
create policy "members can view room roster"
  on public.squad_members for select
  using (
    exists (
      select 1 from public.squad_members self
      where self.squad_code = squad_members.squad_code
        and self.user_id = auth.uid()
    )
  );

drop policy if exists "users can add themselves to a room" on public.squad_members;
create policy "users can add themselves to a room"
  on public.squad_members for insert
  with check (auth.uid() = user_id);

drop policy if exists "users can leave a room" on public.squad_members;
create policy "users can leave a room"
  on public.squad_members for delete
  using (auth.uid() = user_id);

drop policy if exists "members can read room messages" on public.squad_messages;
create policy "members can read room messages"
  on public.squad_messages for select
  using (
    exists (
      select 1 from public.squad_members member
      where member.squad_code = squad_messages.squad_code
        and member.user_id = auth.uid()
    )
  );

drop policy if exists "members can send room messages" on public.squad_messages;
create policy "members can send room messages"
  on public.squad_messages for insert
  with check (
    member_id = auth.uid()::text
    and exists (
      select 1 from public.squad_members member
      where member.squad_code = squad_messages.squad_code
        and member.user_id = auth.uid()
    )
  );

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'squad_messages'
  ) then
    alter publication supabase_realtime add table public.squad_messages;
  end if;
end $$;
