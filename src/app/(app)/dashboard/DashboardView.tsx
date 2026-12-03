"use client";

import { useMemo, useState } from "react";
import ContributionGrid from "@/components/ContributionGrid";
import LogSessionForm from "./LogSessionForm";
import BingoCards from "./BingoCards";
import Milestones from "./Milestones";
import Journal from "./Journal";
import ScrollToEnd from "@/components/ScrollToEnd";
import { useTodayKey } from "@/lib/useToday";
import { fromKey } from "@/lib/dates";
import {
  currentStreak,
  formatHours,
  formatMinutes,
  longestStreak,
  milestones,
  minutesByDay,
  skillWeeks,
  weekDays,
  weekSnapshot,
} from "@/lib/stats";
import type { Session, Skill } from "@/lib/types";

type Props = { skills: Skill[]; allSkills: Skill[]; sessions: Session[] };

export default function DashboardView({ skills, allSkills, sessions }: Props) {
  const todayKey = useTodayKey();
  const [view, setView] = useState<string>("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [popKey, setPopKey] = useState<string | null>(null);

  const skillById = useMemo(() => Object.fromEntries(allSkills.map((s) => [s.id, s])), [allSkills]);

  const visible = view === "all" ? sessions : sessions.filter((s) => s.skill_id === view);
  const byDayAll = useMemo(() => minutesByDay(sessions), [sessions]);
  const byDayVisible = useMemo(() => minutesByDay(visible), [visible]);

  if (!todayKey) return <div className="min-h-[60vh]" aria-busy />;

  const streak = currentStreak(byDayAll, todayKey);
  const best = longestStreak(byDayAll);
  const snap = weekSnapshot(sessions, todayKey);
  const weeks = skillWeeks(skills, sessions, todayKey);
  const totalMinutes = sessions.reduce((a, s) => a + s.minutes, 0);
  const badges = milestones({
    sessionCount: sessions.length,
    totalMinutes,
    longest: best,
    anyBingo: weeks.some((w) => w.bingoWeeks > 0),
  });
  const days = weekDays(todayKey);
  const todayMinutes = byDayAll[todayKey] ?? 0;
  const gridColor = view === "all" ? "green" : (skillById[view]?.color ?? "green");
  const daySessions = selected ? sessions.filter((s) => s.logged_on === selected) : [];

  const delta = snap.thisWeek - snap.lastWeek;

  return (
    <div className="space-y-8">
      {/* ── Today ─────────────────────────────── */}
      <section className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-7 py-2">
          <div className="space-y-3">
            <p className="text-pencil">
              {fromKey(todayKey).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
            </p>
            <h1 className="font-display text-4xl leading-[1.05] font-bold tracking-tight sm:text-5xl">
              {todayMinutes > 0 ? (
                <>Today&apos;s square is <span className="highlight">filled</span>.</>
              ) : streak.days > 0 ? (
                <>Keep your {streak.days}-day run going.</>
              ) : (
                <>Today&apos;s square is waiting.</>
              )}
            </h1>
            <p className="max-w-md text-pencil">
              {todayMinutes > 0
                ? `${formatMinutes(todayMinutes)} logged today. Anything more makes the square darker.`
                : "Any session counts, even five minutes."}
            </p>
          </div>

          {/* This week, Mon–Sun */}
          <div className="flex gap-2" aria-label="This week">
            {days.map((d) => {
              const on = (byDayAll[d] ?? 0) > 0;
              const future = d > todayKey;
              return (
                <div key={d} className="flex flex-col items-center gap-1.5">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-md border text-sm font-semibold ${
                      on
                        ? "border-leaf bg-leaf text-white"
                        : future
                          ? "border-dashed border-rule-strong text-pencil/60"
                          : "border-rule-strong bg-sheet text-pencil"
                    } ${d === popKey ? "square-pop" : ""}`}
                  >
                    {on ? "✓" : ""}
                  </span>
                  <span className={`text-xs ${d === todayKey ? "font-semibold text-ink" : "text-pencil"}`}>
                    {fromKey(d).toLocaleDateString(undefined, { weekday: "narrow" })}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-rule-strong bg-rule-strong sm:grid-cols-4">
            <Stat value={`${streak.days}`} unit={streak.days === 1 ? "day" : "days"} label="Current run" />
            <Stat value={`${best}`} unit={best === 1 ? "day" : "days"} label="Longest run" />
            <Stat
              value={formatHours(snap.thisWeek)}
              unit="h"
              label="This week"
              note={
                snap.lastWeek === 0 && snap.thisWeek === 0
                  ? undefined
                  : delta >= 0
                    ? `${formatMinutes(delta)} more than last week`
                    : `${formatMinutes(-delta)} behind last week`
              }
            />
            <Stat value={formatHours(totalMinutes)} unit="h" label="All time" />
          </div>

        </div>

        <div className="sheet p-5">
          <h2 className="font-display mb-4 text-lg font-semibold">Log a session</h2>
          <LogSessionForm skills={skills} todayKey={todayKey} onLogged={(d) => setPopKey(d)} />
        </div>
      </section>

      {/* ── Grid ──────────────────────────────── */}
      <section className="sheet space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display mr-2 text-lg font-semibold">Your year</h2>
          <button type="button" className="chip" data-on={view === "all"} onClick={() => setView("all")}>
            Everything
          </button>
          {skills.map((s) => (
            <button
              key={s.id}
              type="button"
              className="chip"
              data-on={view === s.id}
              onClick={() => setView(s.id)}
            >
              {s.name}
            </button>
          ))}
        </div>

        <ScrollToEnd className="overflow-x-auto pb-1">
          <ContributionGrid
            data={byDayVisible}
            color={gridColor}
            selected={selected}
            onSelect={(k) => setSelected(k === selected ? null : k)}
            popKey={popKey}
            cell={16}
            gap={3}
          />
        </ScrollToEnd>

        {selected && (
          <div className="rounded-md border border-rule bg-paper p-4">
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <h3 className="font-semibold">
                {fromKey(selected).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
              </h3>
              <button className="text-sm text-pencil hover:text-ink" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
            {daySessions.length === 0 ? (
              <p className="text-sm text-pencil">Nothing logged this day.</p>
            ) : (
              <ul className="space-y-1.5 text-sm">
                {daySessions.map((s) => (
                  <li key={s.id}>
                    <span className="font-medium">{skillById[s.skill_id]?.name ?? "Archived skill"}</span>
                    <span className="text-pencil">, {formatMinutes(s.minutes)}</span>
                    {s.note && <span className="text-pencil">: {s.note}</span>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>

      {/* ── Weekly bingo + milestones ─────────── */}
      <section className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <BingoCards weeks={weeks} days={days} todayKey={todayKey} />
        <Milestones items={badges} />
      </section>

      {/* ── Journal ───────────────────────────── */}
      <Journal sessions={sessions} skillById={skillById} />
    </div>
  );
}

function Stat({ value, unit, label, note }: { value: string; unit: string; label: string; note?: string }) {
  return (
    <div className="bg-sheet px-5 py-4">
      <div className="text-sm text-pencil">{label}</div>
      <div className="font-display mt-1 text-3xl font-bold tabular-nums">
        {value}
        <span className="ml-1 text-base font-medium text-pencil">{unit}</span>
      </div>
      {note && <div className="mt-1 text-xs text-pencil">{note}</div>}
    </div>
  );
}
