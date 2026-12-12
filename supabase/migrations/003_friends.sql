create extension if not exists pgcrypto;

alter table public.profiles
  add column if not exists friend_code text;

create unique index if not exists profiles_friend_code_key on public.profiles (friend_code);

update public.profiles
set friend_code = 'PB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))
where friend_code is null or friend_code = '';

create or replace function public.set_friend_code()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if new.friend_code is null or new.friend_code = '' then
    new.friend_code := 'PB-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_set_friend_code on public.profiles;
create trigger profiles_set_friend_code
before insert on public.profiles
for each row execute function public.set_friend_code();

create table if not exists public.friends (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  friend_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (user_id <> friend_id),
  unique (user_id, friend_id)
);

create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references auth.users(id) on delete cascade,
  to_user_id uuid not null references auth.users(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  check (from_user_id <> to_user_id),
  unique (from_user_id, to_user_id)
);

create table if not exists public.friend_presence (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null default 'online' check (status in ('online', 'focus', 'away', 'offline')),
  detail text,
  last_seen timestamptz not null default now()
);

alter table public.friends enable row level security;
alter table public.friend_requests enable row level security;
alter table public.friend_presence enable row level security;

drop policy if exists "friends_select_related" on public.friends;
create policy "friends_select_related" on public.friends
  for select to authenticated
  using (auth.uid() = user_id or auth.uid() = friend_id);

drop policy if exists "friends_insert_own" on public.friends;
create policy "friends_insert_own" on public.friends
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "friends_delete_related" on public.friends;
create policy "friends_delete_related" on public.friends
  for delete to authenticated
  using (auth.uid() = user_id or auth.uid() = friend_id);

drop policy if exists "friend_requests_select_related" on public.friend_requests;
create policy "friend_requests_select_related" on public.friend_requests
  for select to authenticated
  using (auth.uid() = from_user_id or auth.uid() = to_user_id);

drop policy if exists "friend_requests_insert_own" on public.friend_requests;
create policy "friend_requests_insert_own" on public.friend_requests
  for insert to authenticated
  with check (auth.uid() = from_user_id);

drop policy if exists "friend_requests_update_received" on public.friend_requests;
create policy "friend_requests_update_received" on public.friend_requests
  for update to authenticated
  using (auth.uid() = to_user_id)
  with check (auth.uid() = to_user_id);

drop policy if exists "friend_requests_delete_related" on public.friend_requests;
create policy "friend_requests_delete_related" on public.friend_requests
  for delete to authenticated
  using (auth.uid() = from_user_id or auth.uid() = to_user_id);

drop policy if exists "friend_presence_select_related" on public.friend_presence;
create policy "friend_presence_select_related" on public.friend_presence
  for select to authenticated
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.friends f
      where (f.user_id = auth.uid() and f.friend_id = friend_presence.user_id)
        or (f.friend_id = auth.uid() and f.user_id = friend_presence.user_id)
    )
  );

drop policy if exists "friend_presence_insert_own" on public.friend_presence;
create policy "friend_presence_insert_own" on public.friend_presence
  for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "friend_presence_update_own" on public.friend_presence;
create policy "friend_presence_update_own" on public.friend_presence
  for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_select_own_and_friends" on public.profiles;
create policy "profiles_select_own_and_friends" on public.profiles
  for select to authenticated
  using (
    auth.uid() = id
    or exists (
      select 1 from public.friends f
      where (f.user_id = auth.uid() and f.friend_id = public.profiles.id)
        or (f.friend_id = auth.uid() and f.user_id = public.profiles.id)
    )
  );

create or replace function public.find_profile_by_friend_code(code text)
returns table (id uuid, display_name text, friend_code text, target_exam text, prep_level text)
language sql security definer set search_path = public
as $$
  select p.id, p.display_name, p.friend_code, p.target_exam, p.prep_level
  from public.profiles p
  where upper(p.friend_code) = upper(btrim(code))
  limit 1;
$$;

revoke all on function public.find_profile_by_friend_code(text) from public;
grant execute on function public.find_profile_by_friend_code(text) to authenticated;

create or replace function public.accept_friend_request(request_id uuid)
returns boolean
language plpgsql security definer set search_path = public
as $$
declare
  req public.friend_requests;
begin
  select * into req from public.friend_requests where id = request_id and status = 'pending';
  if not found or req.to_user_id <> auth.uid() then
    return false;
  end if;
  insert into public.friends (user_id, friend_id)
  values (req.to_user_id, req.from_user_id), (req.from_user_id, req.to_user_id)
  on conflict do nothing;
  update public.friend_requests set status = 'accepted' where id = request_id;
  return true;
end;
$$;

revoke all on function public.accept_friend_request(uuid) from public;
grant execute on function public.accept_friend_request(uuid) to authenticated;

create or replace function public.remove_friend(friend_user_id uuid)
returns boolean
language plpgsql security definer set search_path = public
as $$
begin
  delete from public.friends
  where (user_id = auth.uid() and friend_id = friend_user_id)
     or (friend_id = auth.uid() and user_id = friend_user_id);
  return found;
end;
$$;

revoke all on function public.remove_friend(uuid) from public;
grant execute on function public.remove_friend(uuid) to authenticated;

do $$
declare
  table_name text;
begin
  foreach table_name in array array['friends', 'friend_requests', 'friend_presence', 'profiles']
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
