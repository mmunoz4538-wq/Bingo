import Link from "next/link";
import { addDays, fromKey, toKey } from "@/lib/dates";
import type { Challenge } from "@/lib/types";

// Dashboard panel: my progress in each running challenge, plus invites.
export default function ChallengesPanel({ challenges, me, todayKey }: { challenges: Challenge[]; me: string; todayKey: string }) {
  const invites = challenges.filter((c) => c.members.find((m) => m.user_id === me)?.status === "invited");
  const active = challenges.filter(
    (c) => c.ends_on >= todayKey && c.members.find((m) => m.user_id === me)?.status === "joined",
  );
  if (active.length === 0 && invites.length === 0) return null;

  return (
    <section className="sheet sticker p-5">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-xl font-bold">Challenges</h2>
        <Link href="/challenges" className="text-sm font-medium text-pencil hover:text-ink">
          {invites.length > 0 ? (
            <span className="rounded-full bg-marker px-2 py-0.5 text-ink">
              {invites.length} {invites.length === 1 ? "invite" : "invites"}
            </span>
          ) : (
            "See all"
          )}
        </Link>
      </div>
      <ul className="space-y-4">
        {active.map((c) => {
          const mine = c.members.find((m) => m.user_id === me)!;
          const length = Math.round((fromKey(c.ends_on).getTime() - fromKey(c.starts_on).getTime()) / 86_400_000) + 1;
          const left = Array.from({ length }, (_, i) => toKey(addDays(fromKey(c.starts_on), i))).filter((d) => d >= todayKey).length;
          const pct = Math.min(100, (mine.days.length / c.target_days) * 100);
          const done = mine.days.length >= c.target_days;
          return (
            <li key={c.id}>
              <Link href="/challenges" className="block">
                <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate font-semibold">{c.name}</span>
                  <span className="shrink-0 tabular-nums text-pencil">
                    {done ? <span className="font-bold text-ink">Done!</span> : `${mine.days.length}/${c.target_days}`}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-empty">
                  <div className="h-full rounded-full bg-leaf" style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-1 text-xs text-pencil">
                  {left} {left === 1 ? "day" : "days"} left, {c.members.filter((m) => m.status === "joined").length} people
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
