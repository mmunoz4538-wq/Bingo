"use client";

import Link from "next/link";
import BingoBall from "@/components/BingoBall";
import { useTodayKey } from "@/lib/useToday";
import { addDays, fromKey, startOfWeek, toKey } from "@/lib/dates";
import { PALETTES, swatch } from "@/lib/colors";
import { formatMinutes } from "@/lib/stats";
import type { FriendData, Session, Skill } from "@/lib/types";

type Props = { skills: Skill[]; sessions: Session[]; friends: FriendData[] };

function weekOf(start: Date) {
  return Array.from({ length: 7 }, (_, i) => toKey(addDays(start, i)));
}

// Last week, Monday to Sunday, told as a short story.
export default function RecapView({ skills, sessions, friends }: Props) {
  const todayKey = useTodayKey();
  if (!todayKey) return <div className="min-h-[60vh]" aria-busy />;

  const lastStart = addDays(startOfWeek(fromKey(todayKey)), -7);
  const days = weekOf(lastStart);
  const prevDays = weekOf(addDays(lastStart, -7));
  const inWeek = sessions.filter((s) => days.includes(s.logged_on));
  const inPrev = sessions.filter((s) => prevDays.includes(s.logged_on));

  const minutes = inWeek.reduce((a, s) => a + s.minutes, 0);
  const prevMinutes = inPrev.reduce((a, s) => a + s.minutes, 0);
  const activeDays = new Set(inWeek.map((s) => s.logged_on));
  const perDay = days.map((d) => inWeek.filter((s) => s.logged_on === d).reduce((a, s) => a + s.minutes, 0));
  const bestIdx = perDay.indexOf(Math.max(...perDay));

  const perSkill = skills
    .map((sk) => {
      const mine = inWeek.filter((s) => s.skill_id === sk.id);
      const dayCount = new Set(mine.map((s) => s.logged_on)).size;
      return { sk, minutes: mine.reduce((a, s) => a + s.minutes, 0), days: dayCount, bingo: dayCount >= sk.weekly_goal_days };
    })
    .filter((x) => x.minutes > 0 || !x.sk.archived);
  const bingos = perSkill.filter((x) => x.bingo);
  const notes = inWeek.filter((s) => s.note).slice(0, 8);
  const skillById = Object.fromEntries(skills.map((s) => [s.id, s]));

  const friendWeeks = friends
    .map((f) => {
      const fw = f.sessions.filter((s) => days.includes(s.logged_on));
      const fBingos = f.skills.filter(
        (sk) => new Set(fw.filter((s) => s.skill_id === sk.id).map((s) => s.logged_on)).size >= sk.weekly_goal_days,
      );
      return { f, days: new Set(fw.map((s) => s.logged_on)).size, bingos: fBingos };
    })
    .sort((a, b) => b.days - a.days);

  const range = `${fromKey(days[0]).toLocaleDateString(undefined, { month: "short", day: "numeric" })} to ${fromKey(days[6]).toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
  const delta = minutes - prevMinutes;

  const headline =
    activeDays.size === 0
      ? "A quiet week. This week's card is blank and ready."
      : activeDays.size === 7
        ? "Seven out of seven. A perfect week."
        : bingos.length > 0
          ? `You called Bingo ${bingos.length === 1 ? "once" : `${bingos.length} times`}.`
          : `You showed up on ${activeDays.size} ${activeDays.size === 1 ? "day" : "days"}.`;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="board space-y-6 rounded-2xl p-6 sm:p-10">
        <div className="space-y-2">
          <p className="text-white/60">Your week in review, {range}</p>
          <h1 className="font-display text-4xl leading-[1.05] font-extrabold tracking-tight sm:text-5xl">{headline}</h1>
        </div>

        <div className="flex gap-2 sm:gap-3">
          {days.map((d, i) => {
            const on = activeDays.has(d);
            return (
              <div key={d} className="flex flex-1 flex-col items-center gap-2">
                <span
                  className={`flex aspect-square w-full max-w-16 items-center justify-center rounded-lg text-xs font-bold sm:text-sm ${
                    on ? "bg-leaf text-white shadow-[0_3px_0_#1d6e3b]" : "border-2 border-white/20"
                  }`}
                >
                  {on ? formatMinutes(perDay[i]).replace(" min", "m").replace(" h", "h") : ""}
                </span>
                <span className="text-xs text-white/55">
                  {fromKey(d).toLocaleDateString(undefined, { weekday: "short" })}
                </span>
              </div>
            );
          })}
        </div>

        <dl className="grid grid-cols-2 gap-6 border-t border-white/15 pt-6 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-white/60">Time learning</dt>
            <dd className="font-display text-3xl font-bold">{formatMinutes(minutes)}</dd>
            {(minutes > 0 || prevMinutes > 0) && (
              <dd className="text-xs text-white/60">
                {delta >= 0 ? `+${formatMinutes(delta)}` : `${formatMinutes(-delta)} less`} than the week before
              </dd>
            )}
          </div>
          <div>
            <dt className="text-sm text-white/60">Days with learning</dt>
            <dd className="font-display text-3xl font-bold">
              {activeDays.size}
              <span className="text-base font-medium text-white/60"> of 7</span>
            </dd>
          </div>
          {minutes > 0 && (
            <div>
              <dt className="text-sm text-white/60">Biggest day</dt>
              <dd className="font-display text-3xl font-bold">
                {fromKey(days[bestIdx]).toLocaleDateString(undefined, { weekday: "long" })}
              </dd>
              <dd className="text-xs text-white/60">{formatMinutes(perDay[bestIdx])}</dd>
            </div>
          )}
        </dl>
      </header>

      <section className="grid items-start gap-6 md:grid-cols-2">
        <div className="sheet sticker p-5 sm:p-6">
          <h2 className="font-display mb-4 text-xl font-bold">Your cards</h2>
          <ul className="space-y-4">
            {perSkill.map(({ sk, minutes: m, days: d, bingo }) => {
              const pal = PALETTES[sk.color] ?? PALETTES.green;
              return (
                <li key={sk.id} className="flex flex-wrap items-center gap-x-4 gap-y-2">
                  <div className="w-28">
                    <div className="font-semibold">{sk.name}</div>
                    <div className="text-xs text-pencil">{m ? formatMinutes(m) : "No sessions"}</div>
                  </div>
                  <div className="flex gap-1">
                    {Array.from({ length: sk.weekly_goal_days }, (_, i) => (
                      <span
                        key={i}
                        className="h-5 w-5 rounded-[3px] border"
                        style={{
                          background: i < d ? pal[2] : "transparent",
                          borderColor: i < d ? pal[3] : "var(--rule-strong)",
                        }}
                      />
                    ))}
                  </div>
                  <span className="ml-auto text-sm">
                    {bingo ? (
                      <span className="font-display text-lg font-bold"><span className="highlight">Bingo!</span></span>
                    ) : (
                      <span className="text-pencil">{d} of {sk.weekly_goal_days}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="sheet sticker p-5 sm:p-6">
          <h2 className="font-display mb-4 text-xl font-bold">What you learned</h2>
          {notes.length === 0 ? (
            <p className="text-pencil">
              No notes last week. A line about what you learned makes this page a lot more fun to read.
            </p>
          ) : (
            <ul className="space-y-3">
              {notes.map((s) => (
                <li key={s.id} className="border-l-[3px] pl-3" style={{ borderColor: swatch(skillById[s.skill_id]?.color ?? "green") }}>
                  <p>{s.note}</p>
                  <p className="text-xs text-pencil">
                    {skillById[s.skill_id]?.name}, {fromKey(s.logged_on).toLocaleDateString(undefined, { weekday: "long" })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {friendWeeks.length > 0 && (
        <section className="sheet sticker p-5 sm:p-6">
          <h2 className="font-display mb-4 text-xl font-bold">Your friends&apos; week</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {friendWeeks.map(({ f, days: d, bingos: b }) => (
              <li key={f.profile.id}>
                <Link href={`/u/${f.profile.username}`} className="flex items-center gap-3 rounded-lg p-2 transition hover:bg-paper">
                  <BingoBall username={f.profile.username} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold">@{f.profile.username}</div>
                    <div className="text-sm text-pencil">
                      {d} of 7 days
                      {b.length > 0 && (
                        <>
                          , <span className="font-semibold text-ink">Bingo on {b.map((x) => x.name).join(" and ")}</span>
                        </>
                      )}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="flex justify-center pt-2">
        <Link href="/dashboard" className="btn px-6 py-3 text-base">Start this week&apos;s card</Link>
      </div>
    </div>
  );
}
