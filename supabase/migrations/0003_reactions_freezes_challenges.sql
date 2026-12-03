-- Bingo: Stage 3 — reactions, streak freezes, challenges
-- Locally: `npx supabase migration up`. Hosted: paste into the SQL editor and run.

-- ───────────── reactions (🔥 / 👏 on a session) ─────────────
create table public.reactions (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.sessions (id) on delete cascade,
  user_id     uuid not null references public.profiles (id) on delete cascade,
  kind        text not null check (kind in ('fire', 'clap')),
  created_at  timestamptz not null default now(),
  unique (session_id, user_id, kind)
);

create index reactions_session_idx on public.reactions (session_id);

alter table public.reactions enable row level security;

-- You can see and add reactions on any session you're allowed to see:
-- your own, or a friend's.
create or replace function public.can_see_session(sid uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.sessions s
    where s.id = sid
      and (s.user_id = auth.uid() or public.are_friends(auth.uid(), s.user_id))
  );
$$;

create policy "see reactions on visible sessions"
  on public.reactions for select
  using (public.can_see_session(session_id));

create policy "react to a friend's session"
  on public.reactions for insert
  with check (
    auth.uid() = user_id
    and public.can_see_session(session_id)
    and not exists (select 1 from public.sessions s where s.id = session_id and s.user_id = auth.uid())
  );

create policy "remove your own reaction"
  on public.reactions for delete
  using (auth.uid() = user_id);

-- ───────────── streak freezes ─────────────
-- A freeze covers one missed day so a run doesn't break.
create table public.freezes (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  day         date not null,
  created_at  timestamptz not null default now(),
  unique (user_id, day)
);

alter table public.freezes enable row level security;

create policy "manage your own freezes"
  on public.freezes for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "friends can see freezes"
  on public.freezes for select
  using (public.are_friends(auth.uid(), user_id));

-- ───────────── challenges ─────────────
-- "Learn on 20 of the next 30 days", with friends.
create table public.challenges (
  id           uuid primary key default gen_random_uuid(),
  owner        uuid not null references public.profiles (id) on delete cascade,
  name         text not null check (char_length(name) between 1 and 60),
  target_days  int  not null check (target_days between 1 and 90),
  starts_on    date not null,
  ends_on      date not null,
  created_at   timestamptz not null default now(),
  check (ends_on >= starts_on),
  check (ends_on - starts_on < 90),
  check (target_days <= ends_on - starts_on + 1)
);

create table public.challenge_members (
  challenge_id  uuid not null references public.challenges (id) on delete cascade,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  status        text not null default 'invited' check (status in ('invited', 'joined')),
  created_at    timestamptz not null default now(),
  primary key (challenge_id, user_id)
);

alter table public.challenges enable row level security;
alter table public.challenge_members enable row level security;

create or replace function public.is_challenge_member(cid uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.challenge_members m
    where m.challenge_id = cid and m.user_id = auth.uid()
  ) or exists (
    select 1 from public.challenges c where c.id = cid and c.owner = auth.uid()
  );
$$;

create or replace function public.is_challenge_owner(cid uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (select 1 from public.challenges c where c.id = cid and c.owner = auth.uid());
$$;

create policy "members see the challenge"
  on public.challenges for select
  using (public.is_challenge_member(id));

create policy "create a challenge"
  on public.challenges for insert
  with check (auth.uid() = owner);

create policy "owner deletes the challenge"
  on public.challenges for delete
  using (auth.uid() = owner);

create policy "members see each other"
  on public.challenge_members for select
  using (public.is_challenge_member(challenge_id));

-- The owner adds themselves (joined) and invites friends (invited).
create policy "owner adds members"
  on public.challenge_members for insert
  with check (
    public.is_challenge_owner(challenge_id)
    and (
      (user_id = auth.uid() and status = 'joined')
      or (status = 'invited' and public.are_friends(auth.uid(), user_id))
    )
  );

create policy "accept your invite"
  on public.challenge_members for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id and status = 'joined');

create policy "leave, decline, or remove"
  on public.challenge_members for delete
  using (auth.uid() = user_id or public.is_challenge_owner(challenge_id));

-- Challenge members who aren't friends still need to see each other's
-- learning days for the shared board.
create or replace function public.share_a_challenge(a uuid, b uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1
    from public.challenge_members m1
    join public.challenge_members m2 on m1.challenge_id = m2.challenge_id
    where m1.user_id = a and m2.user_id = b
      and m1.status = 'joined' and m2.status = 'joined'
  );
$$;

create policy "challenge partners can read sessions"
  on public.sessions for select
  using (public.share_a_challenge(auth.uid(), user_id));

-- Profiles are already public, so names show up on the board.
