create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  room_slug text not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 24),
  body text not null check (char_length(body) between 1 and 600),
  kind text not null default 'text' check (kind in ('text', 'doubt', 'win', 'poll', 'focus', 'snap', 'system')),
  meta jsonb not null default '{}'::jsonb,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists chat_messages_room_created_idx
  on public.chat_messages (room_slug, created_at desc);

create table if not exists public.chat_reactions (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.chat_messages(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  emoji text not null check (emoji in ('🔥', '🧠', '💀', '👏', '📚', '⚡')),
  created_at timestamptz not null default now(),
  unique (message_id, user_id, emoji)
);

create index if not exists chat_reactions_message_idx
  on public.chat_reactions (message_id);

create table if not exists public.chat_presence (
  user_id uuid primary key references auth.users(id) on delete cascade,
  room_slug text not null,
  author_name text not null check (char_length(author_name) between 1 and 24),
  status text not null default 'online' check (status in ('online', 'focus', 'away')),
  last_seen timestamptz not null default now()
);

create index if not exists chat_presence_room_seen_idx
  on public.chat_presence (room_slug, last_seen desc);

alter table public.chat_messages enable row level security;
alter table public.chat_reactions enable row level security;
alter table public.chat_presence enable row level security;

drop policy if exists "authenticated users can read chat messages" on public.chat_messages;
create policy "authenticated users can read chat messages"
  on public.chat_messages for select
  to authenticated
  using (expires_at is null or expires_at > now());

drop policy if exists "users can send chat messages" on public.chat_messages;
create policy "users can send chat messages"
  on public.chat_messages for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "users can delete own chat messages" on public.chat_messages;
create policy "users can delete own chat messages"
  on public.chat_messages for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "authenticated users can read chat reactions" on public.chat_reactions;
create policy "authenticated users can read chat reactions"
  on public.chat_reactions for select
  to authenticated
  using (true);

drop policy if exists "users can add chat reactions" on public.chat_reactions;
create policy "users can add chat reactions"
  on public.chat_reactions for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "users can remove own chat reactions" on public.chat_reactions;
create policy "users can remove own chat reactions"
  on public.chat_reactions for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "authenticated users can read chat presence" on public.chat_presence;
create policy "authenticated users can read chat presence"
  on public.chat_presence for select
  to authenticated
  using (true);

drop policy if exists "users can update own chat presence" on public.chat_presence;
create policy "users can update own chat presence"
  on public.chat_presence for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "users can edit own chat presence" on public.chat_presence;
create policy "users can edit own chat presence"
  on public.chat_presence for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

do $$
declare
  table_name text;
begin
  foreach table_name in array array['chat_messages', 'chat_reactions', 'chat_presence']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end $$;
