"use client";

import { addDays, fromKey, startOfWeek, toKey } from "@/lib/dates";
import { useTodayKey } from "@/lib/useToday";

const PALETTES: Record<string, string[]> = {
  green: ["#9be9a8", "#40c463", "#30a14e", "#216e39"],
  blue: ["#a5d8ff", "#4dabf7", "#1c7ed6", "#1864ab"],
  purple: ["#d0bfff", "#9775fa", "#7048e8", "#5f3dc4"],
  orange: ["#ffd8a8", "#ffa94d", "#f76707", "#d9480f"],
  pink: ["#fcc2d7", "#f783ac", "#e64980", "#a61e4d"],
};

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const WEEKS = 53;

function level(minutes: number): number {
  if (minutes <= 0) return -1;
  if (minutes < 15) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  return 3;
}

type Props = {
  /** minutes logged per day, keyed by YYYY-MM-DD */
  data: Record<string, number>;
  color?: string;
};

export default function ContributionGrid({ data, color = "green" }: Props) {
  // "Today" must come from the viewer's clock, so wait until we're in the browser.
  const todayKey = useTodayKey();
  const palette = PALETTES[color] ?? PALETTES.green;

  if (!todayKey) {
    return <div className="h-[118px]" aria-hidden />;
  }

  const firstMonday = addDays(startOfWeek(fromKey(todayKey)), -7 * (WEEKS - 1));

  const columns: { key: string; date: Date; future: boolean }[][] = [];
  const monthLabels: { col: number; label: string }[] = [];

  for (let w = 0; w < WEEKS; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(firstMonday, w * 7 + d);
      const key = toKey(date);
      col.push({ key, date, future: key > todayKey });
      if (date.getDate() === 1) {
        monthLabels.push({ col: w, label: MONTHS[date.getMonth()] });
      }
    }
    columns.push(col);
  }

  const total = Object.values(data).filter((m) => m > 0).length;

  return (
    <div className="inline-block text-left">
      <div className="relative ml-7 h-4 text-[10px] text-muted">
        {monthLabels.map((m) => (
          <span key={`${m.col}-${m.label}`} className="absolute" style={{ left: m.col * 13 }}>
            {m.label}
          </span>
        ))}
      </div>
      <div className="flex gap-[3px]">
        <div className="mr-1 flex w-6 flex-col gap-[3px] text-[10px] leading-[10px] text-muted">
          {["Mon", "", "Wed", "", "Fri", "", ""].map((d, i) => (
            <span key={i} className="h-[10px]">{d}</span>
          ))}
        </div>
        {columns.map((col, w) => (
          <div key={w} className="flex flex-col gap-[3px]">
            {col.map(({ key, date, future }) => {
              const minutes = data[key] ?? 0;
              const lvl = level(minutes);
              return (
                <div
                  key={key}
                  title={
                    future
                      ? undefined
                      : `${minutes ? `${minutes} min` : "Nothing logged"} · ${date.toDateString()}`
                  }
                  className="h-[10px] w-[10px] rounded-[2px]"
                  style={{
                    background: future ? "transparent" : lvl < 0 ? "var(--empty)" : palette[lvl],
                    outline: key === todayKey ? "1px solid var(--muted)" : undefined,
                  }}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between gap-4 text-[11px] text-muted">
        <span>{total} active day{total === 1 ? "" : "s"} in the last year</span>
        <span className="flex items-center gap-1">
          Less
          <span className="h-[10px] w-[10px] rounded-[2px]" style={{ background: "var(--empty)" }} />
          {palette.map((c) => (
            <span key={c} className="h-[10px] w-[10px] rounded-[2px]" style={{ background: c }} />
          ))}
          More
        </span>
      </div>
    </div>
  );
}
