import { addDays, fromKey, startOfWeek, toKey } from "./dates";
import type { Session, Skill } from "./types";

export function minutesByDay(sessions: Session[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of sessions) out[s.logged_on] = (out[s.logged_on] ?? 0) + s.minutes;
  return out;
}

/**
 * Current run of consecutive active days. A run that ended yesterday is still
 * "alive" (today isn't over yet), so we never show a broken streak before midnight.
 * Frozen days keep a run connected but don't add to it.
 */
export function currentStreak(
  byDay: Record<string, number>,
  todayKey: string,
  frozen: Set<string> = new Set(),
) {
  const today = fromKey(todayKey);
  const loggedToday = (byDay[todayKey] ?? 0) > 0;
  let cursor = loggedToday ? today : addDays(today, -1);
  let days = 0;
  for (;;) {
    const k = toKey(cursor);
    if ((byDay[k] ?? 0) > 0) days++;
    else if (!frozen.has(k)) break;
    cursor = addDays(cursor, -1);
  }
  return { days, loggedToday };
}

export function longestStreak(byDay: Record<string, number>, frozen: Set<string> = new Set()): number {
  const keys = [...new Set([...Object.keys(byDay).filter((k) => byDay[k] > 0), ...frozen])].sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const k of keys) {
    const learned = (byDay[k] ?? 0) > 0 ? 1 : 0;
    run = prev && toKey(addDays(fromKey(prev), 1)) === k ? run + learned : learned;
    best = Math.max(best, run);
    prev = k;
  }
  return best;
}

/* ───────── streak freezes ─────────
   Everyone starts with 1. Each week you call Bingo on any skill earns 1 more.
   You can hold at most 2. Using one covers a single missed day. */

export const MAX_FREEZES = 2;

export function freezeBalance(
  skills: Skill[],
  sessions: Session[],
  freezes: string[],
  todayKey: string,
): number {
  const thisWeek = startOfWeek(fromKey(todayKey));
  const firstDay = [...sessions.map((s) => s.logged_on), ...freezes].sort()[0];
  let held = 1;
  if (!firstDay) return held;

  let week = startOfWeek(fromKey(firstDay));
  while (week <= thisWeek) {
    const a = toKey(week);
    const b = toKey(addDays(week, 6));
    held -= freezes.filter((d) => d >= a && d <= b).length;
    held = Math.max(0, held);
    if (week < thisWeek) {
      const bingo = skills.some((sk) => {
        const days = new Set(
          sessions.filter((s) => s.skill_id === sk.id && s.logged_on >= a && s.logged_on <= b).map((s) => s.logged_on),
        );
        return days.size >= sk.weekly_goal_days;
      });
      if (bingo) held = Math.min(MAX_FREEZES, held + 1);
    }
    week = addDays(week, 7);
  }
  return held;
}

/**
 * If yesterday was missed but the run before it is alive, a freeze can repair it.
 * Returns the run length that would be saved, or 0 when there's nothing to repair.
 */
export function repairableRun(byDay: Record<string, number>, frozen: Set<string>, todayKey: string): number {
  const yesterday = toKey(addDays(fromKey(todayKey), -1));
  if ((byDay[yesterday] ?? 0) > 0 || frozen.has(yesterday)) return 0;
  const { days } = currentStreak(byDay, yesterday, frozen); // run ending the day before yesterday
  return days;
}

/** Minutes so far this week vs. the same span of last week (Strava-style snapshot). */
export function weekSnapshot(sessions: Session[], todayKey: string) {
  const today = fromKey(todayKey);
  const thisStart = startOfWeek(today);
  const dayIndex = Math.round((today.getTime() - thisStart.getTime()) / 86_400_000);
  const lastStart = addDays(thisStart, -7);
  const lastSameDay = addDays(lastStart, dayIndex);

  const a = toKey(thisStart);
  const b = toKey(lastStart);
  const c = toKey(lastSameDay);

  let thisWeek = 0;
  let lastWeek = 0;
  for (const s of sessions) {
    if (s.logged_on >= a && s.logged_on <= todayKey) thisWeek += s.minutes;
    else if (s.logged_on >= b && s.logged_on <= c) lastWeek += s.minutes;
  }
  return { thisWeek, lastWeek };
}

/** Mon–Sun keys for the week containing today. */
export function weekDays(todayKey: string): string[] {
  const start = startOfWeek(fromKey(todayKey));
  return Array.from({ length: 7 }, (_, i) => toKey(addDays(start, i)));
}

function daysActiveInWeek(sessions: Session[], weekStart: Date) {
  const a = toKey(weekStart);
  const b = toKey(addDays(weekStart, 6));
  return new Set(sessions.filter((s) => s.logged_on >= a && s.logged_on <= b).map((s) => s.logged_on)).size;
}

export type SkillWeek = {
  skill: Skill;
  daysThisWeek: number;
  activeDays: Set<string>;
  bingo: boolean; // weekly goal reached
  /** Consecutive weeks the goal was reached, counting this week only once it's done. */
  bingoWeeks: number;
  minutesTotal: number;
};

export function skillWeeks(skills: Skill[], sessions: Session[], todayKey: string): SkillWeek[] {
  const thisStart = startOfWeek(fromKey(todayKey));
  const days = weekDays(todayKey);

  return skills.map((skill) => {
    const mine = sessions.filter((s) => s.skill_id === skill.id);
    const activeDays = new Set(mine.filter((s) => days.includes(s.logged_on)).map((s) => s.logged_on));
    const bingo = activeDays.size >= skill.weekly_goal_days;

    let bingoWeeks = bingo ? 1 : 0;
    let week = addDays(thisStart, -7);
    for (let i = 0; i < 60; i++) {
      if (daysActiveInWeek(mine, week) >= skill.weekly_goal_days) {
        bingoWeeks++;
        week = addDays(week, -7);
      } else break;
    }

    return {
      skill,
      daysThisWeek: activeDays.size,
      activeDays,
      bingo,
      bingoWeeks,
      minutesTotal: mine.reduce((a, s) => a + s.minutes, 0),
    };
  });
}

/* ───────── milestones: earned automatically, never opt-in ───────── */

export type Milestone = {
  id: string;
  label: string;
  detail: string;
  earned: boolean;
  /** 0–1 progress toward it when not yet earned */
  progress: number;
};

export function milestones(opts: {
  sessionCount: number;
  totalMinutes: number;
  longest: number;
  anyBingo: boolean;
}): Milestone[] {
  const { sessionCount, totalMinutes, longest, anyBingo } = opts;
  const hours = totalMinutes / 60;
  const m = (id: string, label: string, detail: string, value: number, target: number): Milestone => ({
    id,
    label,
    detail,
    earned: value >= target,
    progress: Math.min(1, value / target),
  });

  return [
    m("first", "First square", "Log your first session", sessionCount, 1),
    m("week", "Seven in a row", "A 7-day run", longest, 7),
    m("bingo", "First Bingo", "Hit a weekly goal", anyBingo ? 1 : 0, 1),
    m("ten-hours", "Ten hours", "10 hours of learning", hours, 10),
    m("fifty", "Fifty sessions", "Log 50 sessions", sessionCount, 50),
    m("month", "Thirty in a row", "A 30-day run", longest, 30),
    m("hundred-hours", "Hundred hours", "100 hours of learning", hours, 100),
  ];
}

export function formatMinutes(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const r = min % 60;
  return r ? `${h} h ${r} min` : `${h} h`;
}

export function formatHours(min: number): string {
  const h = min / 60;
  return h >= 10 ? `${Math.round(h)}` : `${Math.round(h * 10) / 10}`;
}

/* ───────── friends ───────── */

export type FriendSummary = {
  run: number;
  loggedToday: boolean;
  weekActive: Set<string>;
  bingos: number; // skills with this week's card complete
  skillCount: number;
  weekMinutes: number;
  latest: Session | null;
};

export function friendSummary(
  skills: Skill[],
  sessions: Session[],
  todayKey: string,
  freezes: string[] = [],
): FriendSummary {
  const byDay = minutesByDay(sessions);
  const { days, loggedToday } = currentStreak(byDay, todayKey, new Set(freezes));
  const week = weekDays(todayKey);
  const weekActive = new Set(sessions.filter((s) => week.includes(s.logged_on)).map((s) => s.logged_on));
  const weeks = skillWeeks(skills, sessions, todayKey);
  return {
    run: days,
    loggedToday,
    weekActive,
    bingos: weeks.filter((w) => w.bingo).length,
    skillCount: skills.length,
    weekMinutes: sessions.filter((s) => week.includes(s.logged_on)).reduce((a, s) => a + s.minutes, 0),
    latest: sessions[0] ?? null,
  };
}
