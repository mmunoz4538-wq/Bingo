"use client";

import { addDays, fromKey, startOfWeek, toKey } from "@/lib/dates";
import { useTodayKey } from "@/lib/useToday";
import type { Session, Skill } from "@/lib/types";

const BAR: Record<string, string> = {
  green: "#40c463",
  blue: "#4dabf7",
  purple: "#9775fa",
  orange: "#ffa94d",
  pink: "#f783ac",
};

// Weekly goals are counted in days (Mon–Sun), not streaks, so one missed day
// never wipes out progress.
export default function WeekProgress({ skills, sessions }: { skills: Skill[]; sessions: Session[] }) {
  const todayKey = useTodayKey();
  if (!todayKey) return <div className="h-10" />;

  const start = startOfWeek(fromKey(todayKey));
  const weekStart = toKey(start);
  const weekEnd = toKey(addDays(start, 6));

  return (
    <ul className="space-y-3">
      {skills.map((skill) => {
        const days = new Set(
          sessions
            .filter((s) => s.skill_id === skill.id && s.logged_on >= weekStart && s.logged_on <= weekEnd)
            .map((s) => s.logged_on),
        ).size;
        const pct = Math.min(100, (days / skill.weekly_goal_days) * 100);
        const done = days >= skill.weekly_goal_days;
        return (
          <li key={skill.id} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span>{skill.name}</span>
              <span className={done ? "font-medium text-emerald-600" : "text-muted"}>
                {days}/{skill.weekly_goal_days} days {done && "· goal hit 🎉"}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-empty">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${pct}%`, background: BAR[skill.color] ?? BAR.green }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
