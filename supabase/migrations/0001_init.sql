-- Squares: Phase 1 schema
-- Run this in the Supabase SQL editor (or with `supabase db push`).

-- ───────────── profiles ─────────────
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  username     text unique not null check (username ~ '^[a-z0-9_]{3,20}$'),
  display_name text,
  created_at   timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Profiles are readable by anyone (needed for public profile pages in Phase 2).
create policy "profiles are public"
  on public.profiles for select using (true);

create policy "users update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Create a profile row automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, username, display_name)
  values (
    new.id,
    lower(new.raw_user_meta_data ->> 'username'),
    coalesce(new.raw_user_meta_data ->> 'display_name', new.raw_user_meta_data ->> 'username')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────── skills ─────────────
create table public.skills (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references public.profiles (id) on delete cascade,
  name              text not null check (char_length(name) between 1 and 40),
  weekly_goal_days  int  not null default 4 check (weekly_goal_days between 1 and 7),
  color             text not null default 'green',
  archived          boolean not null default false,
  created_at        timestamptz not null default now()
);

create index skills_user_idx on public.skills (user_id);

alter table public.skills enable row level security;

create policy "users manage own skills"
  on public.skills for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ───────────── sessions (one log entry = one study session) ─────────────
create table public.sessions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  skill_id    uuid not null references public.skills (id) on delete cascade,
  minutes     int  not null check (minutes between 1 and 1440),
  note        text check (char_length(note) <= 500),
  logged_on   date not null default current_date,
  created_at  timestamptz not null default now()
);

create index sessions_user_date_idx on public.sessions (user_id, logged_on);
create index sessions_skill_idx on public.sessions (skill_id);

alter table public.sessions enable row level security;

create policy "users manage own sessions"
  on public.sessions for all
  using (auth.uid() = user_id)
  with check (
    auth.uid() = user_id
    and exists (select 1 from public.skills s where s.id = skill_id and s.user_id = auth.uid())
  );
