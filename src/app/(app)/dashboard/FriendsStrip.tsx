import Link from "next/link";
import BingoBall from "@/components/BingoBall";
import WeekDots from "@/components/WeekDots";
import { friendSummary } from "@/lib/stats";
import type { FriendData } from "@/lib/types";

type Props = {
  friends: FriendData[];
  days: string[];
  todayKey: string;
  incomingRequests: number;
};

// Dashboard panel: each friend's current run and their week at a glance.
export default function FriendsStrip({ friends, days, todayKey, incomingRequests }: Props) {
  const rows = friends
    .map((f) => ({ f, s: friendSummary(f.skills, f.sessions, todayKey, f.freezes) }))
    .sort((a, b) => Number(b.s.loggedToday) - Number(a.s.loggedToday) || b.s.run - a.s.run);

  return (
    <section className="sheet sticker p-5">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-xl font-bold">Friends</h2>
        <Link href="/friends" className="text-sm font-medium text-pencil hover:text-ink">
          {incomingRequests > 0 ? (
            <span className="rounded-full bg-marker px-2 py-0.5 text-ink">
              {incomingRequests} {incomingRequests === 1 ? "request" : "requests"}
            </span>
          ) : (
            "See all"
          )}
        </Link>
      </div>

      {rows.length === 0 ? (
        <div className="space-y-3">
          <p className="text-pencil">
            Learning is easier when someone notices. Add a friend to see their runs here.
          </p>
          <Link href="/friends" className="btn-quiet">Add a friend</Link>
        </div>
      ) : (
        <ul className="space-y-1">
          {rows.slice(0, 6).map(({ f, s }) => (
            <li key={f.profile.id}>
              <Link
                href={`/u/${f.profile.username}`}
                className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-paper"
              >
                <BingoBall username={f.profile.username} size={36} />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-semibold">@{f.profile.username}</div>
                  <div className="text-xs text-pencil">
                    {s.loggedToday ? "Learned today" : s.run > 0 ? "Not yet today" : "Taking a break"}
                    {s.bingos > 0 && <span className="font-semibold text-ink">, Bingo ×{s.bingos}</span>}
                  </div>
                </div>
                <div className="hidden sm:block">
                  <WeekDots days={days} active={s.weekActive} todayKey={todayKey} size={11} />
                </div>
                <div className="w-14 text-right">
                  <div className="font-display text-xl leading-none font-bold tabular-nums">{s.run}</div>
                  <div className="text-[11px] text-pencil">day run</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
