import Link from "next/link";
import { PALETTES } from "@/lib/colors";
import type { SkillWeek } from "@/lib/stats";

type Props = { weeks: SkillWeek[]; days: string[]; todayKey: string };

// One row per skill: the weekly goal as a strip of squares.
// Fill them all and you call Bingo.
export default function BingoCards({ weeks, days, todayKey }: Props) {
  const daysLeft = days.filter((d) => d >= todayKey).length; // including today

  return (
    <div className="sheet sticker p-5 sm:p-6">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-xl font-bold">This week&apos;s card</h2>
        <span className="flex items-baseline gap-3 text-sm text-pencil">
          {daysLeft === 1 ? "Last day of the week" : `${daysLeft} days left`}
          <Link href="/recap" className="font-medium text-ink underline-offset-2 hover:underline">
            Last week
          </Link>
        </span>
      </div>

      <ul className="space-y-5">
        {weeks.map((w) => {
          const palette = PALETTES[w.skill.color] ?? PALETTES.green;
          const goal = w.skill.weekly_goal_days;
          const need = Math.max(0, goal - w.daysThisWeek);
          const reachable = need <= daysLeft;
          return (
            <li key={w.skill.id} className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <div className="w-36 min-w-0">
                <Link href={`/skills/${w.skill.id}`} className="block truncate font-semibold hover:underline">
                  {w.skill.name}
                </Link>
                <div className="text-xs text-pencil">{goal} days a week</div>
              </div>

              <div className="flex gap-1.5" aria-label={`${w.daysThisWeek} of ${goal} days`}>
                {Array.from({ length: goal }, (_, i) => {
                  const filled = i < w.daysThisWeek;
                  return (
                    <span
                      key={i}
                      className="h-7 w-7 rounded-[4px] border"
                      style={{
                        background: filled ? palette[2] : "transparent",
                        borderColor: filled ? palette[3] : "var(--rule-strong)",
                        borderStyle: filled ? "solid" : "dashed",
                      }}
                    />
                  );
                })}
                {w.daysThisWeek > goal && (
                  <span className="ml-1 self-center text-sm font-semibold text-pencil">
                    +{w.daysThisWeek - goal}
                  </span>
                )}
              </div>

              <div className="ml-auto text-right text-sm">
                {w.bingo ? (
                  <span className="font-display text-xl font-bold">
                    <span className="highlight">Bingo!</span>
                  </span>
                ) : reachable ? (
                  <span className="text-pencil">
                    {need} more {need === 1 ? "day" : "days"} for Bingo
                  </span>
                ) : (
                  <span className="text-pencil">Fresh card on Monday</span>
                )}
                {w.bingoWeeks > 1 && (
                  <div className="text-xs text-pencil">{w.bingoWeeks} weeks in a row</div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
