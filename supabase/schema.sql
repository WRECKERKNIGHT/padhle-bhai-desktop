-- PADHLE BHAI · production data model (Supabase / Postgres)
-- Run this in the Supabase SQL editor after creating a project.
-- The current app is local-first; this schema is for the account + sync phase.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Profiles (one row per auth user)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Bhai',
  class text,
  target_exam text not null default 'jee-main',
  attempt_year text,
  prep_level text,
  pet_name text not null default 'Bhai',
  pet_color text not null default 'lime' check (pet_color in ('lime', 'tangerine', 'butter')),
  pet_kind text not null default 'blob' check (pet_kind in ('blob', 'bot', 'ghost', 'sprout', 'comet', 'star')),
  pet_accessory text not null default 'auto' check (pet_accessory in ('auto', 'none', 'shades', 'crown', 'headphones', 'party', 'halo', 'aura')),
  target_percentile text,
  xp integer not null default 0 check (xp >= 0),
  coins integer not null default 0 check (coins >= 0),
  streak integer not null default 0 check (streak >= 0),
  best_streak integer not null default 0 check (best_streak >= 0),
  last_active date,
  progress jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles
  add column if not exists progress jsonb not null default '{}'::jsonb;

alter table public.profiles
  add column if not exists pet_kind text not null default 'blob',
  add column if not exists pet_accessory text not null default 'auto',
  add column if not exists target_percentile text;

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- Questions (original content; reviewed before publishing)
-- ---------------------------------------------------------------------------
create table if not exists public.questions (
  id text primary key,
  exam_slug text not null,
  subject text not null,
  topic text not null,
  difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
  prompt text not null,
  options jsonb not null check (jsonb_array_length(options) >= 2),
  answer_index integer not null check (answer_index >= 0),
  explanation text not null,
  xp integer not null default 40 check (xp > 0),
  published boolean not null default false,
  source_note text,
  created_at timestamptz not null default now()
);

create index if not exists questions_exam_subject_idx
  on public.questions (exam_slug, subject, published);

alter table public.questions enable row level security;

create policy "questions_read_published" on public.questions
  for select using (published = true);

-- ---------------------------------------------------------------------------
-- Attempts (append-only answer log)
-- ---------------------------------------------------------------------------
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id text not null references public.questions (id) on delete cascade,
  selected_index integer,
  correct boolean not null,
  created_at timestamptz not null default now()
);

create index if not exists attempts_user_created_idx
  on public.attempts (user_id, created_at desc);

alter table public.attempts enable row level security;

create policy "attempts_select_own" on public.attempts
  for select using (auth.uid() = user_id);

create policy "attempts_insert_own" on public.attempts
  for insert with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Mistakes (current bank; leaves after two correct re-attempts)
-- ---------------------------------------------------------------------------
create table if not exists public.mistakes (
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id text not null references public.questions (id) on delete cascade,
  fix_count integer not null default 0 check (fix_count >= 0),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

alter table public.mistakes enable row level security;

create policy "mistakes_own" on public.mistakes
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Daily missions
-- ---------------------------------------------------------------------------
create table if not exists public.missions (
  user_id uuid not null references public.profiles (id) on delete cascade,
  mission_date date not null,
  mission_id text not null,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, mission_date, mission_id)
);

alter table public.missions enable row level security;

create policy "missions_own" on public.missions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Squads (invite-only groups of four)
-- ---------------------------------------------------------------------------
create table if not exists public.squads (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  invite_code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now()
);

create table if not exists public.squad_members (
  squad_id uuid not null references public.squads (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (squad_id, user_id)
);

alter table public.squads enable row level security;
alter table public.squad_members enable row level security;

create policy "squads_member_read" on public.squads
  for select using (
    exists (
      select 1 from public.squad_members m
      where m.squad_id = squads.id and m.user_id = auth.uid()
    )
  );

create policy "squad_members_read" on public.squad_members
  for select using (
    exists (
      select 1 from public.squad_members m
      where m.squad_id = squad_members.squad_id and m.user_id = auth.uid()
    )
  );

-- Writes for squads go through trusted server functions, not the anon client.

-- ---------------------------------------------------------------------------
-- 1v1 battle rooms (Realtime)
-- Both players must be signed in. Reads are available to any authenticated
-- user with a room code; writes are limited to the host and joined guest.
-- ---------------------------------------------------------------------------
create table if not exists public.battle_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  subject text not null,
  host_id uuid references auth.users(id) on delete set null,
  guest_id uuid references auth.users(id) on delete set null,
  host_name text not null,
  guest_name text,
  status text not null default 'waiting' check (status in ('waiting', 'playing', 'finished')),
  question_ids jsonb not null default '[]'::jsonb,
  host_score integer not null default 0 check (host_score >= 0),
  guest_score integer not null default 0 check (guest_score >= 0),
  host_progress integer not null default 0 check (host_progress >= 0),
  guest_progress integer not null default 0 check (guest_progress >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.battle_rooms add column if not exists host_id uuid references auth.users(id) on delete set null;
alter table public.battle_rooms add column if not exists guest_id uuid references auth.users(id) on delete set null;

create index if not exists battle_rooms_code_idx on public.battle_rooms (code);
create index if not exists battle_rooms_created_idx on public.battle_rooms (created_at desc);

alter table public.battle_rooms enable row level security;

drop policy if exists "battle_rooms_anon_all" on public.battle_rooms;
drop policy if exists "battle_rooms_read_auth" on public.battle_rooms;
drop policy if exists "battle_rooms_insert_host" on public.battle_rooms;
drop policy if exists "battle_rooms_update_player" on public.battle_rooms;

create policy "battle_rooms_read_auth" on public.battle_rooms
  for select to authenticated using (true);
create policy "battle_rooms_insert_host" on public.battle_rooms
  for insert to authenticated with check (host_id = auth.uid());
create policy "battle_rooms_update_player" on public.battle_rooms
  for update to authenticated
  using (host_id = auth.uid() or guest_id = auth.uid())
  with check (host_id = auth.uid() or guest_id = auth.uid());

-- Atomic guest join. The guest cannot overwrite scores while claiming a room.
create or replace function public.join_battle_room(p_code text, p_name text)
returns public.battle_rooms
language plpgsql security definer set search_path = public as $$
declare joined public.battle_rooms;
begin
  if auth.uid() is null then
    raise exception 'Sign in required';
  end if;

  update public.battle_rooms
    set guest_id = auth.uid(),
        guest_name = left(coalesce(nullif(trim(p_name), ''), 'Guest'), 24),
        status = 'playing',
        updated_at = now()
    where code = upper(p_code)
      and status = 'waiting'
      and guest_id is null
      and host_id <> auth.uid()
    returning * into joined;

  if not found then
    raise exception 'Room is not open';
  end if;

  return joined;
end;
$$;

revoke all on function public.join_battle_room(text, text) from public, anon;
grant execute on function public.join_battle_room(text, text) to authenticated;

-- Realtime: run once. If the table is already in the publication, ignore the error.
alter publication supabase_realtime add table public.battle_rooms;

-- Housekeeping: delete stale rooms after a day. Run from a cron/service role.
create or replace function public.cleanup_battle_rooms()
returns void language sql security definer as $$
  delete from public.battle_rooms where created_at < now() - interval '1 day';
$$;

revoke all on function public.cleanup_battle_rooms() from public, anon, authenticated;
