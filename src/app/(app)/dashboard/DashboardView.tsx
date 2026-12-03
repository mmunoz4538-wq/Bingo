"use client";

import { useCallback, useMemo, useState } from "react";
import ContributionGrid from "@/components/ContributionGrid";
import ScrollToEnd from "@/components/ScrollToEnd";
import BingoCelebration from "@/components/BingoCelebration";
import LogSessionForm from "./LogSessionForm";
import BingoCards from "./BingoCards";
import Milestones from "./Milestones";
import Journal from "./Journal";
import FriendsStrip from "./FriendsStrip";
import FriendsToday from "./FriendsToday";
import { useTodayKey } from "@/lib/useToday";
import { addDays, fromKey, toKey } from "@/lib/dates";
import RepairRun from "./RepairRun";
import {
  currentStreak,
  freezeBalance,
  formatHours,
  repairableRun,
  formatMinutes,
  longestStreak,
  milestones,
  minutesByDay,
  skillWeeks,
  weekDays,
  weekSnapshot,
} from "@/lib/stats";
import type { Challenge, FriendData, Reaction, Session, Skill } from "@/lib/types";
import ChallengesPanel from "./ChallengesPanel";
import Link from "next/link";

type Props = {
  skills: Skill[];
  allSkills: Skill[];
  sessions: Session[];
  friends: FriendData[];
  incomingRequests: number;
  freezes: string[];
  reactions: Reaction[];
  me: string;
  challenges: Challenge[];
};

export default function DashboardView({
  skills,
  allSkills,
  sessions,
  friends,
  incomingRequests,
  freezes,
  reactions,
  me,
  challenges,
}: Props) {
  const todayKey = useTodayKey();
  const [view, setView] = useState<string>("all");
  const [selected, setSelected] = useState<string | null>(null);
  const [popKey, setPopKey] = useState<string | null>(null);
  const [celebrate, setCelebrate] = useState<{ name: string; goal: number } | null>(null);
  const endCelebration = useCallback(() => setCelebrate(null), []);

  const skillById = useMemo(() => Object.fromEntries(allSkills.map((s) => [s.id, s])), [allSkills]);
  const visible = useMemo(
    () => (view === "all" ? sessions : sessions.filter((s) => s.skill_id === view)),
    [sessions, view],
  );
  const byDayAll = useMemo(() => minutesByDay(sessions), [sessions]);
  const byDayVisible = useMemo(() => minutesByDay(visible), [visible]);
  const frozen = useMemo(() => new Set(freezes), [freezes]);

  if (!todayKey) return <div className="min-h-[60vh]" aria-busy />;

  const streak = currentStreak(byDayAll, todayKey, frozen);
  const best = longestStreak(byDayAll, frozen);
  const freezesHeld = freezeBalance(skills, sessions, freezes, todayKey);
  const repairRun = repairableRun(byDayAll, frozen, todayKey);
  const yesterdayKey = toKey(addDays(fromKey(todayKey), -1));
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

  function handleLogged(day: string, skillId: string) {
    setPopKey(day);
    // Did this log complete the skill's weekly card?
    const w = weeks.find((x) => x.skill.id === skillId);
    if (
      w &&
      days.includes(day) &&
      !w.bingo &&
      !w.activeDays.has(day) &&
      w.activeDays.size + 1 >= w.skill.weekly_goal_days
    ) {
      setCelebrate({ name: w.skill.name, goal: w.skill.weekly_goal_days });
    }
  }

  return (
    <div className="space-y-6">
      {celebrate && (
        <BingoCelebration skillName={celebrate.name} goal={celebrate.goal} onDone={endCelebration} />
      )}

      {[1, 2].includes(fromKey(todayKey).getDay()) && sessions.some((s) => s.logged_on < days[0] && s.logged_on >= toKey(addDays(fromKey(days[0]), -7))) && (
        <Link
          href="/recap"
          className="sheet sticker flex items-center gap-4 border-ink px-5 py-3 transition hover:-translate-y-0.5"
        >
          <span className="font-display text-2xl" aria-hidden>📬</span>
          <span className="flex-1">
            <strong>Your week in review is ready.</strong>{" "}
            <span className="text-pencil">See last week&apos;s squares, Bingos and what you learned.</span>
          </span>
          <span className="text-sm font-semibold">Open</span>
        </Link>
      )}

      {/* ── Today ─────────────────────────────── */}
      <section className="grid gap-6 lg:grid-cols-[1fr_390px]">
        <div className="board flex min-w-0 flex-col gap-8 rounded-2xl p-6 sm:p-8">
          <div className="space-y-3">
            <p className="text-white/60">
              {fromKey(todayKey).toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
            </p>
            <h1 className="font-display text-4xl leading-[1.02] font-extrabold tracking-tight sm:text-[52px]">
              {todayMinutes > 0 ? (
                <>
                  Today&apos;s square is <span className="text-marker">filled.</span>
                </>
              ) : streak.days > 0 ? (
                <>Keep your {streak.days}-day run going.</>
              ) : (
                <>Today&apos;s square is waiting.</>
              )}
            </h1>
            <p className="max-w-md text-white/70">
              {todayMinutes > 0
                ? `${formatMinutes(todayMinutes)} logged today. More time makes the square darker.`
                : "Any session counts, even five minutes."}
            </p>
          </div>

          {/* This week, Mon–Sun */}
          <div className="flex gap-2 sm:gap-3" aria-label="This week">
            {days.map((d) => {
              const on = (byDayAll[d] ?? 0) > 0;
              const future = d > todayKey;
              const isToday = d === todayKey;
              return (
                <div key={d} className="flex flex-col items-center gap-2">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-bold sm:h-12 sm:w-12 ${
                      on
                        ? "bg-leaf text-white shadow-[0_3px_0_#1d6e3b]"
                        : isToday
                          ? "border-2 border-marker"
                          : future
                            ? "border-2 border-dashed border-white/20"
                            : "border-2 border-white/25"
                    } ${d === popKey ? "square-pop" : ""}`}
                  >
                    {on ? "✓" : ""}
                  </span>
                  <span className={`text-xs ${isToday ? "font-bold text-marker" : "text-white/55"}`}>
                    {fromKey(d).toLocaleDateString(undefined, { weekday: "narrow" })}
                  </span>
                </div>
              );
            })}
          </div>

          {repairRun > 0 && freezesHeld > 0 && (
            <RepairRun day={yesterdayKey} run={repairRun} held={freezesHeld} />
          )}

          {/* Friends today */}
          <FriendsToday friends={friends} todayKey={todayKey} />

          <dl className="mt-auto grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-6 sm:grid-cols-4">
            <Stat
              value={`${streak.days}`}
              unit={streak.days === 1 ? "day" : "days"}
              label="Current run"
              note={`❄ ${freezesHeld} ${freezesHeld === 1 ? "freeze" : "freezes"} saved`}
            />
            <Stat value={`${best}`} unit={best === 1 ? "day" : "days"} label="Longest run" />
            <Stat
              value={formatHours(snap.thisWeek)}
              unit="h"
              label="This week"
              note={
                snap.lastWeek === 0 && snap.thisWeek === 0
                  ? undefined
                  : delta >= 0
                    ? `+${formatMinutes(delta)} vs last week`
                    : `${formatMinutes(-delta)} behind last week`
              }
            />
            <Stat value={formatHours(totalMinutes)} unit="h" label="All time" />
          </dl>
        </div>

        <div className="sheet sticker p-5 sm:p-6">
          <h2 className="font-display mb-4 text-xl font-bold">Log a session</h2>
          <LogSessionForm skills={skills} todayKey={todayKey} onLogged={handleLogged} />
        </div>
      </section>

      {/* ── Grid ──────────────────────────────── */}
      <section className="sheet sticker space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display mr-2 text-xl font-bold">Your year</h2>
          <button type="button" className="chip" data-on={view === "all"} onClick={() => setView("all")}>
            Everything
          </button>
          {skills.map((s) => (
            <button key={s.id} type="button" className="chip" data-on={view === s.id} onClick={() => setView(s.id)}>
              {s.name}
            </button>
          ))}
          {view !== "all" && skillById[view] && (
            <Link href={`/skills/${view}`} className="ml-auto text-sm font-semibold underline-offset-2 hover:underline">
              Open {skillById[view].name} page
            </Link>
          )}
        </div>

        <ScrollToEnd className="overflow-x-auto pb-1">
          <ContributionGrid
            data={byDayVisible}
            color={gridColor}
            selected={selected}
            onSelect={(k) => setSelected(k === selected ? null : k)}
            popKey={popKey}
            frozen={view === "all" ? frozen : undefined}
            cell={16}
            gap={3}
          />
        </ScrollToEnd>

        {selected && (
          <div className="rounded-lg border border-rule bg-paper p-4">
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

      {/* ── Week card + journal | friends + milestones ─ */}
      <section className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-6">
          <BingoCards weeks={weeks} days={days} todayKey={todayKey} />
          <Journal sessions={sessions} skillById={skillById} reactions={reactions} me={me} />
        </div>
        <div className="min-w-0 space-y-6">
          <FriendsStrip friends={friends} days={days} todayKey={todayKey} incomingRequests={incomingRequests} />
          <ChallengesPanel challenges={challenges} me={me} todayKey={todayKey} />
          <Milestones items={badges} />
        </div>
      </section>
    </div>
  );
}

function Stat({ value, unit, label, note }: { value: string; unit: string; label: string; note?: string }) {
  return (
    <div>
      <dt className="text-sm text-white/60">{label}</dt>
      <dd className="font-display mt-0.5 text-3xl font-bold tabular-nums">
        {value}
        <span className="ml-1 text-base font-medium text-white/60">{unit}</span>
      </dd>
      {note && <dd className="mt-0.5 text-xs text-white/60">{note}</dd>}
    </div>
  );
}
