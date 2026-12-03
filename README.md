# Bingo

**Show up for what you're learning.** Log a study session, fill a square. Watch your consistency grow on a GitHub-style grid — and (soon) see what your friends are learning too.

## Status: Phase 1 (MVP) + polish

- Sign up / log in (Supabase Auth, email + password, username)
- Skills with a weekly goal, added as a commitment: "I'm learning Spanish and I'll show up 4 days a week"
- Log a session in seconds: skill chips, quick durations, Today / Yesterday / Earlier, optional note
- **This week's card:** each skill's weekly goal is a row of squares. Fill them all and you call **Bingo!**
- Year grid for everything or per skill. Hover a square to see the day, click it to open that day's sessions
- Stats: current run, longest run, this week vs. the same point last week, all-time hours
- Milestones earned automatically (first square, 7 in a row, first Bingo, 10 hours, …)
- Learning journal grouped by day, with two-step remove
- Light and dark mode, mobile layout, reduced-motion support

### Design notes

Based on research into Duolingo, Strava, GitHub and other habit apps:

- **Any session counts.** Duolingo found a lower bar kept far more people on a streak.
- **A run is never shown as broken before the day is over**, and you can log yesterday's session today.
- **Weekly goals reset on Monday** so one missed week doesn't wipe out a good month.
- **Celebrate what you have** (Bingo, milestones), never guilt.

### Friends (Phase 2)

- Add friends by username, or share your profile link (`/u/username`)
- Accept or decline requests
- Friends page: each friend's current run, this week, their Bingo cards and a grid, plus a feed of what they're learning
- Dashboard: who learned today, and a Friends panel ranked by today and current run
- Profiles at `/u/username`. Progress is visible to friends only (enforced by Row-Level Security)

### Stage 3

- **Reactions:** 🔥 and 👏 on friends' sessions (one tap, tap again to take it back). Yours show in your journal
- **Streak freezes:** everyone starts with 1, each week you call Bingo earns 1 more, hold up to 2.
  If you miss yesterday, use a freeze to keep your run going. Frozen days show as striped ice squares
- **Challenges:** "learn on 20 of the next 30 days" with friends. Shared board with everyone's squares,
  invites, join/decline, leave/delete. Any skill counts. Everyone who reaches the goal wins
- **Weekly recap** at `/recap`: last week's squares, time vs. the week before, your cards, what you learned,
  and your friends' week. The dashboard links to it on Mondays and Tuesdays

### Skill pages

Every skill has its own page at `/skills/<id>` (click a skill name anywhere):
current and longest run for that skill, Bingo weeks, total time, average day,
a month calendar of big daily squares (click a day to see its sessions and notes),
the last 12 weeks against your goal, the skill's year grid, and its journal.

### Roadmap

- Deploy (Vercel + hosted Supabase) so friends can join from anywhere
- Weekly recap by email (needs deployment + an email provider such as Resend)
- **Phase 3:** group challenges, streak freezes, weekly recap email
- **Phase 4:** GitHub / LeetCode auto-import, milestones, share-as-image

## Tech

Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase (Postgres + Auth + Row-Level Security)

## Run it locally

1. **Create a Supabase project** at [supabase.com](https://supabase.com) (free tier is fine).
2. **Create the tables:** open *SQL Editor* in Supabase and run each file in
   [`supabase/migrations/`](supabase/migrations/) in order (`0001_init.sql`, `0002_friends.sql`, `0003_reactions_freezes_challenges.sql`).
   With the local Supabase CLI instead: `npx supabase start` applies them, and
   `npx supabase migration up` applies new ones to a running local database.
3. **Set env vars:**
   ```bash
   cp .env.example .env.local
   ```
   Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   from *Project Settings → API*.
4. **(Optional, for faster testing)** In *Authentication → Sign In / Providers → Email*,
   turn off "Confirm email" so new accounts are logged in immediately.
   If you leave it on, add `http://localhost:3000/auth/callback` under
   *Authentication → URL Configuration → Redirect URLs*.
5. **Start it:**
   ```bash
   npm install
   npm run dev
   ```
   Open http://localhost:3000.

## Project structure

```
src/
  app/
    page.tsx               landing page
    login/                 sign in / sign up (server actions)
    auth/callback/         email confirmation handler
    (app)/                 signed-in area (shared nav)
      dashboard/           grids, log form, weekly progress, recent sessions
      skills/              add / archive skills
      actions.ts           server actions: addSkill, logSession, …
  components/
    ContributionGrid.tsx   the GitHub-style grid
  lib/
    supabase/server.ts     Supabase client for server code
    dates.ts               local-date helpers
  proxy.ts                 refreshes auth session, guards private routes
supabase/migrations/       database schema + RLS policies
```

## How the data works

| table      | what it holds                                              |
|------------|------------------------------------------------------------|
| `profiles` | one per user: `username`, `display_name` (public)          |
| `skills`   | what a user is learning + `weekly_goal_days` + `color`     |
| `sessions` | one row per study session: `minutes`, `note`, `logged_on`  |

Row-Level Security makes sure each user can only read and write their own skills and sessions.
Dates are stored as the user's **local** calendar day, so a 11pm session counts for today.
