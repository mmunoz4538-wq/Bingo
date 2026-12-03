"use client";

import Link from "next/link";
import BingoBall from "@/components/BingoBall";
import ContributionGrid from "@/components/ContributionGrid";
import WeekDots from "@/components/WeekDots";
import ScrollToEnd from "@/components/ScrollToEnd";
import { useTodayKey } from "@/lib/useToday";
import { fromKey } from "@/lib/dates";
import { swatch } from "@/lib/colors";
import { formatMinutes, friendSummary, minutesByDay, skillWeeks, weekDays } from "@/lib/stats";
import type { FriendData, Reaction, Session, Skill } from "@/lib/types";
import Reactions from "@/components/Reactions";

function dayLabel(key: string, todayKey: string) {
  const diff = Math.round((fromKey(todayKey).getTime() - fromKey(key).getTime()) / 86_400_000);
  if (diff === 0) return "today";
  if (diff === 1) return "yesterday";
  if (diff < 7) return fromKey(key).toLocaleDateString(undefined, { weekday: "long" });
  return fromKey(key).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function FriendsView({
  friends,
  reactions,
  me,
}: {
  friends: FriendData[];
  reactions: Reaction[];
  me: string;
}) {
  const todayKey = useTodayKey();
  if (!todayKey) return <div className="min-h-[40vh]" aria-busy />;

  if (friends.length === 0) {
    return (
      <div className="sheet mx-auto max-w-lg space-y-3 p-8 text-center">
        <div className="flex justify-center gap-2">
          {["ana", "ben", "kai"].map((n) => (
            <BingoBall key={n} username={n} size={44} />
          ))}
        </div>
        <h2 className="font-display text-2xl font-bold">No friends here yet</h2>
        <p className="text-pencil">
          Send a request using their username, or share your profile link so they can add you.
        </p>
      </div>
    );
  }

  const days = weekDays(todayKey);
  const rows = friends
    .map((f) => ({ f, s: friendSummary(f.skills, f.sessions, todayKey, f.freezes) }))
    .sort((a, b) => Number(b.s.loggedToday) - Number(a.s.loggedToday) || b.s.run - a.s.run);

  // Combined activity feed across friends.
  const skillIndex: Record<string, Skill> = {};
  const owner: Record<string, string> = {};
  for (const f of friends) {
    for (const s of f.skills) skillIndex[s.id] = s;
    for (const s of f.sessions) owner[s.id] = f.profile.username;
  }
  const feed: Session[] = friends
    .flatMap((f) => f.sessions.slice(0, 20))
    .sort((a, b) => b.logged_on.localeCompare(a.logged_on))
    .slice(0, 25);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      <section className="min-w-0 space-y-6">
        {rows.map(({ f, s }) => {
          const weeks = skillWeeks(f.skills, f.sessions, todayKey);
          return (
            <article key={f.profile.id} className="sheet sticker overflow-hidden">
              <div className="flex flex-wrap items-center gap-4 p-5">
                <BingoBall username={f.profile.username} size={52} />
                <div className="min-w-0 flex-1">
                  <Link href={`/u/${f.profile.username}`} className="font-display text-xl font-bold hover:underline">
                    @{f.profile.username}
                  </Link>
                  <div className="text-sm text-pencil">
                    {s.loggedToday ? "Learned today" : s.latest ? `Last learned ${dayLabel(s.latest.logged_on, todayKey)}` : "No sessions yet"}
                    {s.weekMinutes > 0 && `, ${formatMinutes(s.weekMinutes)} this week`}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-4xl leading-none font-extrabold tabular-nums">{s.run}</div>
                  <div className="text-xs text-pencil">day run</div>
                </div>
              </div>

              <div className="border-t border-rule px-5 py-4">
                <ScrollToEnd className="overflow-x-auto">
                  <ContributionGrid
                    data={minutesByDay(f.sessions)}
                    frozen={new Set(f.freezes ?? [])}
                    weeks={38}
                    cell={13}
                    gap={3}
                    showLegend={false}
                    label={`@${f.profile.username}'s learning`}
                  />
                </ScrollToEnd>
              </div>

              <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-rule bg-paper/60 px-5 py-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-pencil">This week</span>
                  <WeekDots days={days} active={s.weekActive} todayKey={todayKey} size={13} />
                </div>
                <div className="flex flex-wrap gap-2">
                  {weeks.map((w) => (
                    <span
                      key={w.skill.id}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
                        w.bingo ? "border-ink bg-marker text-[#16233f]" : "border-rule-strong bg-sheet"
                      }`}
                    >
                      <span className="h-2 w-2 rounded-[2px]" style={{ background: swatch(w.skill.color) }} />
                      {w.skill.name}
                      <span className={w.bingo ? "font-bold" : "text-pencil"}>
                        {w.bingo ? "Bingo!" : `${w.daysThisWeek}/${w.skill.weekly_goal_days}`}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <aside className="sheet sticker min-w-0 p-5 lg:sticky lg:top-20">
        <h2 className="font-display mb-4 text-xl font-bold">What friends are learning</h2>
        {feed.length === 0 ? (
          <p className="text-pencil">When your friends log sessions, they show up here.</p>
        ) : (
          <ul className="space-y-4">
            {feed.map((s) => {
              const skill = skillIndex[s.skill_id];
              const who = owner[s.id];
              return (
                <li key={s.id} className="flex gap-3">
                  <BingoBall username={who} size={30} />
                  <div className="min-w-0 flex-1 text-sm">
                    <p>
                      <Link href={`/u/${who}`} className="font-semibold hover:underline">@{who}</Link>{" "}
                      <span className="text-pencil">did</span> {formatMinutes(s.minutes)}{" "}
                      <span className="text-pencil">of</span>{" "}
                      <span className="font-medium">{skill?.name ?? "something"}</span>
                    </p>
                    {s.note && (
                      <p className="mt-1 rounded-md border-l-[3px] bg-paper px-2.5 py-1.5 text-ink/90" style={{ borderColor: swatch(skill?.color ?? "green") }}>
                        {s.note}
                      </p>
                    )}
                    <div className="flex items-center justify-between gap-2">
                      <Reactions
                        sessionId={s.id}
                        reactions={reactions.filter((r) => r.session_id === s.id)}
                        me={me}
                        canReact
                      />
                      <p className="mt-1.5 text-xs text-pencil">{dayLabel(s.logged_on, todayKey)}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </aside>
    </div>
  );
}
