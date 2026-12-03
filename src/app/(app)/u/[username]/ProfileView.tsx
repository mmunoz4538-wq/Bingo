"use client";

import ContributionGrid from "@/components/ContributionGrid";
import ScrollToEnd from "@/components/ScrollToEnd";
import { useTodayKey } from "@/lib/useToday";
import { PALETTES } from "@/lib/colors";
import {
  currentStreak,
  formatHours,
  formatMinutes,
  longestStreak,
  minutesByDay,
  skillWeeks,
} from "@/lib/stats";
import type { Session, Skill } from "@/lib/types";

type Props = { skills: Skill[]; sessions: Session[]; freezes: string[]; isMe: boolean; username: string };

export default function ProfileView({ skills, sessions, freezes, isMe, username }: Props) {
  const todayKey = useTodayKey();
  if (!todayKey) return <div className="min-h-[40vh]" aria-busy />;

  const byDay = minutesByDay(sessions);
  const frozen = new Set(freezes);
  const run = currentStreak(byDay, todayKey, frozen).days;
  const best = longestStreak(byDay, frozen);
  const total = sessions.reduce((a, s) => a + s.minutes, 0);
  const weeks = skillWeeks(skills, sessions, todayKey);
  const notes = sessions.filter((s) => s.note).slice(0, 6);
  const skillById = Object.fromEntries(skills.map((s) => [s.id, s]));

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-rule-strong bg-rule-strong">
        {[
          { v: run, u: run === 1 ? "day" : "days", l: "Current run" },
          { v: best, u: best === 1 ? "day" : "days", l: "Longest run" },
          { v: formatHours(total), u: "h", l: "This year" },
        ].map((x) => (
          <div key={x.l} className="bg-sheet px-5 py-4">
            <div className="text-sm text-pencil">{x.l}</div>
            <div className="font-display text-3xl font-bold tabular-nums">
              {x.v}
              <span className="ml-1 text-base font-medium text-pencil">{x.u}</span>
            </div>
          </div>
        ))}
      </section>

      <section className="sheet sticker p-5 sm:p-6">
        <h2 className="font-display mb-4 text-xl font-bold">{isMe ? "Your year" : `@${username}'s year`}</h2>
        <ScrollToEnd className="overflow-x-auto pb-1">
          <ContributionGrid data={byDay} frozen={frozen} cell={16} gap={3} label={`@${username}'s learning`} />
        </ScrollToEnd>
      </section>

      <section className="grid items-start gap-6 lg:grid-cols-2">
        <div className="sheet sticker p-5 sm:p-6">
          <h2 className="font-display mb-4 text-xl font-bold">Learning right now</h2>
          {weeks.length === 0 ? (
            <p className="text-pencil">No skills yet.</p>
          ) : (
            <ul className="space-y-4">
              {weeks.map((w) => {
                const palette = PALETTES[w.skill.color] ?? PALETTES.green;
                return (
                  <li key={w.skill.id} className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <div className="w-32">
                      <div className="font-semibold">{w.skill.name}</div>
                      <div className="text-xs text-pencil">{formatHours(w.minutesTotal)} h total</div>
                    </div>
                    <div className="flex gap-1">
                      {Array.from({ length: w.skill.weekly_goal_days }, (_, i) => (
                        <span
                          key={i}
                          className="h-5 w-5 rounded-[3px] border"
                          style={{
                            background: i < w.daysThisWeek ? palette[2] : "transparent",
                            borderColor: i < w.daysThisWeek ? palette[3] : "var(--rule-strong)",
                          }}
                        />
                      ))}
                    </div>
                    <span className="ml-auto text-sm">
                      {w.bingo ? <span className="font-display text-lg font-bold"><span className="highlight">Bingo!</span></span> : <span className="text-pencil">{w.daysThisWeek} of {w.skill.weekly_goal_days} days</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="sheet sticker p-5 sm:p-6">
          <h2 className="font-display mb-4 text-xl font-bold">Recent notes</h2>
          {notes.length === 0 ? (
            <p className="text-pencil">No notes yet.</p>
          ) : (
            <ul className="space-y-3">
              {notes.map((s) => (
                <li key={s.id} className="border-l-[3px] pl-3" style={{ borderColor: PALETTES[skillById[s.skill_id]?.color ?? "green"]?.[2] }}>
                  <p>{s.note}</p>
                  <p className="text-xs text-pencil">
                    {skillById[s.skill_id]?.name ?? "Skill"}, {formatMinutes(s.minutes)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
