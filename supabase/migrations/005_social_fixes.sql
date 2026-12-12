-- Social repair: friend codes, chat reactions, and ADDA rooms.
-- These fixes are idempotent and safe to run on existing databases.

-- Friend codes avoid pgcrypto being outside the trigger search_path.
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

-- Every auth user, including anonymous guests, needs a profile before social rows.
create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data->>'name'), ''), 'Bhai')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists create_profile_for_new_user on auth.users;
create trigger create_profile_for_new_user
  after insert on auth.users
  for each row execute function public.create_profile_for_new_user();

-- The earlier constraint was stored with literal question marks instead of emoji.
alter table public.chat_reactions drop constraint if exists chat_reactions_emoji_check;
alter table public.chat_reactions add constraint chat_reactions_emoji_check
  check (emoji in ('🔥', '🧠', '💀', '👏', '📚', '⚡'));

-- Legacy squad tables required squad_id even though the app joins by squad_code.
alter table public.squad_members add column if not exists id uuid not null default gen_random_uuid();
alter table public.squad_members drop constraint if exists squad_members_pkey;
alter table public.squad_members add constraint squad_members_pkey primary key (id);
alter table public.squad_members alter column squad_id drop not null;

-- Avoid recursive RLS when squad_members policies query squad_members.
create or replace function public.is_squad_member(p_squad_code text, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.squad_members
    where squad_code = p_squad_code and user_id = p_user_id
  );
$$;
revoke all on function public.is_squad_member(text, uuid) from public;
grant execute on function public.is_squad_member(text, uuid) to authenticated, anon;

drop policy if exists "members can view room roster" on public.squad_members;
create policy "members can view room roster"
  on public.squad_members for select
  using (public.is_squad_member(squad_code));

drop policy if exists "members can read room messages" on public.squad_messages;
create policy "members can read room messages"
  on public.squad_messages for select
  using (public.is_squad_member(squad_code));

drop policy if exists "members can send room messages" on public.squad_messages;
create policy "members can send room messages"
  on public.squad_messages for insert
  with check (member_id = auth.uid()::text and public.is_squad_member(squad_code));
