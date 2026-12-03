-- Bingo: friends
-- Locally: `npx supabase migration up`. Hosted: paste into the SQL editor and run.

create table public.friendships (
  id          uuid primary key default gen_random_uuid(),
  requester   uuid not null references public.profiles (id) on delete cascade,
  addressee   uuid not null references public.profiles (id) on delete cascade,
  status      text not null default 'pending' check (status in ('pending', 'accepted')),
  created_at  timestamptz not null default now(),
  check (requester <> addressee)
);

-- One friendship per pair, whichever direction it was sent in.
create unique index friendships_pair_idx
  on public.friendships (least(requester, addressee), greatest(requester, addressee));

alter table public.friendships enable row level security;

create policy "see your own friendships"
  on public.friendships for select
  using (auth.uid() in (requester, addressee));

create policy "send a friend request"
  on public.friendships for insert
  with check (auth.uid() = requester and status = 'pending');

create policy "accept a request sent to you"
  on public.friendships for update
  using (auth.uid() = addressee)
  with check (auth.uid() = addressee and status = 'accepted');

create policy "remove a friendship or request"
  on public.friendships for delete
  using (auth.uid() in (requester, addressee));

-- True when a and b are accepted friends. Security definer so it can be used
-- inside other tables' policies without exposing the friendships table.
create or replace function public.are_friends(a uuid, b uuid)
returns boolean
language sql
stable
security definer set search_path = ''
as $$
  select exists (
    select 1 from public.friendships f
    where f.status = 'accepted'
      and ((f.requester = a and f.addressee = b) or (f.requester = b and f.addressee = a))
  );
$$;

-- Friends can see each other's skills and sessions (read only).
create policy "friends can read skills"
  on public.skills for select
  using (public.are_friends(auth.uid(), user_id));

create policy "friends can read sessions"
  on public.sessions for select
  using (public.are_friends(auth.uid(), user_id));
