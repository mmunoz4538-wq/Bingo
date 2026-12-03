"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import ContributionGrid from "@/components/ContributionGrid";
import MonthCalendar from "@/components/MonthCalendar";
import ScrollToEnd from "@/components/ScrollToEnd";
import LogSessionForm from "../../dashboard/LogSessionForm";
import Journal from "../../dashboard/Journal";
import { useTodayKey } from "@/lib/useToday";
import { addDays, fromKey, startOfWeek, toKey } from "@/lib/dates";
import { PALETTES } from "@/lib/colors";
import { currentStreak, formatHours, formatMinutes, longestStreak, minutesByDay, skillWeeks } from "@/lib/stats";
import type { Reaction, Session, Skill } from "@/lib/types";

type Props = { skill: Skill; sessions: Session[]; reactions: Reaction[]; me: string };

export default function SkillView({ skill, sessions, reactions, me }: Props) {
  const todayKey = useTodayKey();
  const [selected, setSelected] = useState<string | null>(null);
  const [popKey, setPopKey] = useState<string | null>(null);
  const byDay = useMemo(() => minutesByDay(sessions), [sessions]);
  const palette = PALETTES[skill.color] ?? PALETTES.green;

  if (!todayKey) return <div className="min-h-[60vh]" aria-busy />;

  const run = currentStreak(byDay, todayKey).days;
  const best = longestStreak(byDay);
  const total = sessions.reduce((a, s) => a + s.minutes, 0);
  const week = skillWeeks([skill], sessions, todayKey)[0];
  const earliest = sessions.at(-1)?.logged_on;
  const activeDays = Object.keys(byDay).length;
  const avg = activeDays ? Math.round(total / activeDays) : 0;

  // Last 12 weeks, oldest first: days learned vs goal.
  const thisMonday = startOfWeek(fromKey(todayKey));
  const history = Array.from({ length: 12 }, (_, i) => {
    const start = addDays(thisMonday, -7 * (11 - i));
    const a = toKey(start);
    const b = toKey(addDays(start, 6));
    const days = new Set(sessions.filter((s) => s.logged_on >= a && s.logged_on <= b).map((s) => s.logged_on)).size;
    return { start, days, current: i === 11 };
  });
  const bingoWeeks = history.filter((w) => w.days >= skill.weekly_goal_days).length;

  const daySessions = selected ? sessions.filter((s) => s.logged_on === selected) : [];

  return (
    <div className="space-y-6">
      <Link href="/skills" className="inline-block text-sm font-medium text-pencil hover:text-ink">
        All skills
      </Link>

      {/* Header */}
      <header className="board overflow-hidden rounded-2xl">
        <div className="h-2" style={{ background: `linear-gradient(90deg, ${palette[1]}, ${palette[3]})` }} />
        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
            <div className="min-w-0 flex-1">
              <h1 className="font-display flex items-center gap-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
                <span className="h-8 w-8 shrink-0 rounded-md sm:h-10 sm:w-10" style={{ background: palette[2], boxShadow: `0 3px 0 ${palette[3]}` }} />
                {skill.name}
              </h1>
              <p className="mt-2 text-white/65">
                Goal: {skill.weekly_goal_days} {skill.weekly_goal_days === 1 ? "day" : "days"} a week.{" "}
                {week.bingo
                  ? "This week's card is complete."
                  : `${week.daysThisWeek} of ${skill.weekly_goal_days} so far this week.`}
              </p>
            </div>
            {week.bingo && (
              <span className="font-display rotate-[-3deg] rounded-md bg-marker px-3 py-1 text-2xl font-extrabold text-[#16233f]">
                Bingo!
              </span>
            )}
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-5">
            <BoardStat label="Current run" value={`${run}`} unit={run === 1 ? "day" : "days"} />
            <BoardStat label="Longest run" value={`${best}`} unit={best === 1 ? "day" : "days"} />
            <BoardStat label="Bingo weeks" value={`${bingoWeeks}`} unit="of 12" />
            <BoardStat label="Total time" value={formatHours(total)} unit="h" />
            <BoardStat
              label="Average day"
              value={avg >= 60 ? `${Math.round((avg / 60) * 10) / 10}` : `${avg}`}
              unit={avg >= 60 ? "h" : "min"}
            />
          </dl>
        </div>
      </header>

      {/* Month of daily squares + day detail / log */}
      <section className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="sheet sticker min-w-0 p-5 sm:p-6">
          <MonthCalendar
            data={byDay}
            color={skill.color}
            todayKey={todayKey}
            selected={selected}
            onSelect={(k) => setSelected(k === selected ? null : k)}
            earliest={earliest}
          />
        </div>

        <div className="min-w-0 space-y-6">
          {selected && (
            <div className="sheet sticker p-5">
              <div className="mb-3 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-lg font-bold">
                  {fromKey(selected).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
                </h2>
                <button type="button" className="text-sm text-pencil hover:text-ink" onClick={() => setSelected(null)}>
                  Close
                </button>
              </div>
              {daySessions.length === 0 ? (
                <p className="text-pencil">No {skill.name} this day.</p>
              ) : (
                <ul className="space-y-3">
                  {daySessions.map((s) => (
                    <li key={s.id} className="border-l-[3px] pl-3" style={{ borderColor: palette[2] }}>
                      <div className="font-semibold">{formatMinutes(s.minutes)}</div>
                      {s.note ? <p>{s.note}</p> : <p className="text-sm text-pencil">No note</p>}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="sheet sticker p-5">
            <h2 className="font-display mb-4 text-lg font-bold">Log {skill.name}</h2>
            <LogSessionForm skills={[skill]} todayKey={todayKey} onLogged={(d) => setPopKey(d)} />
          </div>
        </div>
      </section>

      {/* Last 12 weeks */}
      <section className="sheet sticker p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-xl font-bold">Last 12 weeks</h2>
          <span className="text-sm text-pencil">Days learned each week. The line is your goal.</span>
        </div>
        <div className="relative">
          <div
            className="pointer-events-none absolute right-0 left-0 border-t-2 border-dashed border-ink/40"
            style={{ bottom: `calc(28px + ${(skill.weekly_goal_days / 7) * 140}px)` }}
            aria-hidden
          />
          <ol className="grid grid-cols-12 items-end gap-1.5 sm:gap-3">
            {history.map((w) => {
              const hit = w.days >= skill.weekly_goal_days;
              return (
                <li key={toKey(w.start)} className="flex flex-col items-center gap-1.5">
                  <span className="h-4 text-xs font-bold">{hit ? "★" : ""}</span>
                  <div className="flex h-[140px] w-full flex-col-reverse gap-[2px]" aria-label={`${w.days} days`}>
                    {Array.from({ length: 7 }, (_, i) => (
                      <span
                        key={i}
                        className="w-full flex-1 rounded-[2px]"
                        style={{
                          background: i < w.days ? (hit ? palette[2] : palette[1]) : "var(--empty)",
                          opacity: w.current && i >= w.days ? 0.5 : 1,
                        }}
                      />
                    ))}
                  </div>
                  <span className={`h-4 text-[10px] whitespace-nowrap sm:text-xs ${w.current ? "font-bold" : "text-pencil"}`}>
                    {w.current ? "Now" : w.start.toLocaleDateString(undefined, { month: "numeric", day: "numeric" })}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* The year */}
      <section className="sheet sticker space-y-4 p-5 sm:p-6">
        <h2 className="font-display text-xl font-bold">{skill.name} this year</h2>
        <ScrollToEnd className="overflow-x-auto pb-1">
          <ContributionGrid
            data={byDay}
            color={skill.color}
            selected={selected}
            onSelect={(k) => setSelected(k === selected ? null : k)}
            popKey={popKey}
            cell={16}
            gap={3}
            label={`${skill.name} activity`}
          />
        </ScrollToEnd>
      </section>

      <Journal sessions={sessions} skillById={{ [skill.id]: skill }} reactions={reactions} me={me} title={`${skill.name} journal`} />
    </div>
  );
}

function BoardStat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div>
      <dt className="text-sm text-white/60">{label}</dt>
      <dd className="font-display mt-0.5 text-3xl font-bold tabular-nums">
        {value}
        {unit && <span className="ml-1 text-base font-medium text-white/60">{unit}</span>}
      </dd>
    </div>
  );
}
