"use client";

import { useState } from "react";
import { addDays, fromKey, startOfWeek, toKey } from "@/lib/dates";
import { useTodayKey } from "@/lib/useToday";
import { PALETTES } from "@/lib/colors";
import { formatMinutes } from "@/lib/stats";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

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
  weeks?: number;
  cell?: number;
  gap?: number;
  /** Day that is currently open in a detail view */
  selected?: string | null;
  onSelect?: (key: string) => void;
  /** Day to animate as freshly filled */
  popKey?: string | null;
  showLegend?: boolean;
  label?: string;
  /** Days covered by a streak freeze */
  frozen?: Set<string>;
};

export default function ContributionGrid({
  data,
  color = "green",
  weeks = 53,
  cell = 11,
  gap = 3,
  selected,
  onSelect,
  popKey,
  showLegend = true,
  label = "Learning activity",
  frozen,
}: Props) {
  const todayKey = useTodayKey();
  const [hover, setHover] = useState<{ key: string; x: number; y: number } | null>(null);
  const palette = PALETTES[color] ?? PALETTES.green;
  const pitch = cell + gap;
  const height = 7 * pitch - gap;

  if (!todayKey) {
    return <div style={{ height: height + 44 }} aria-hidden />;
  }

  const firstMonday = addDays(startOfWeek(fromKey(todayKey)), -7 * (weeks - 1));
  const columns: { key: string; date: Date; future: boolean }[][] = [];
  const monthLabels: { col: number; label: string }[] = [];

  for (let w = 0; w < weeks; w++) {
    const col = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(firstMonday, w * 7 + d);
      const key = toKey(date);
      col.push({ key, date, future: key > todayKey });
      if (date.getDate() === 1 && w < weeks - 1) {
        monthLabels.push({ col: w, label: MONTHS[date.getMonth()] });
      }
    }
    columns.push(col);
  }

  const activeDays = Object.keys(data).filter((k) => data[k] > 0 && k >= toKey(firstMonday)).length;
  const interactive = Boolean(onSelect);

  return (
    <div className="relative inline-block max-w-full text-left" onMouseLeave={() => setHover(null)}>
      <div className="relative ml-8 h-5 text-xs text-pencil">
        {monthLabels.map((m) => (
          <span key={`${m.col}-${m.label}`} className="absolute" style={{ left: m.col * pitch }}>
            {m.label}
          </span>
        ))}
      </div>

      <div className="flex" role="grid" aria-label={label}>
        <div className="mr-2 flex w-6 flex-col text-[11px] text-pencil" style={{ gap }}>
          {["Mon", "", "Wed", "", "Fri", "", ""].map((d, i) => (
            <span key={i} style={{ height: cell, lineHeight: `${cell}px` }}>{d}</span>
          ))}
        </div>

        <div className="flex" style={{ gap }}>
          {columns.map((col, w) => (
            <div key={w} className="flex flex-col" style={{ gap }} role="row">
              {col.map(({ key, future }) => {
                if (future) return <span key={key} style={{ width: cell, height: cell }} />;
                const minutes = data[key] ?? 0;
                const lvl = level(minutes);
                const isToday = key === todayKey;
                const isSelected = key === selected;
                const isFrozen = lvl < 0 && Boolean(frozen?.has(key));
                const Tag = interactive ? "button" : "span";
                return (
                  <Tag
                    key={key}
                    role="gridcell"
                    type={interactive ? "button" : undefined}
                    aria-label={`${fromKey(key).toDateString()}: ${minutes ? formatMinutes(minutes) : isFrozen ? "frozen" : "nothing logged"}`}
                    aria-selected={interactive ? isSelected : undefined}
                    onClick={interactive ? () => onSelect?.(key) : undefined}
                    onMouseEnter={(e) => {
                      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                      setHover({ key, x: r.left + r.width / 2, y: r.top });
                    }}
                    onFocus={(e) => {
                      const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                      setHover({ key, x: r.left + r.width / 2, y: r.top });
                    }}
                    onBlur={() => setHover(null)}
                    className={`block rounded-[2px] ${key === popKey ? "square-pop" : ""} ${interactive ? "cursor-pointer" : ""}`}
                    style={{
                      width: cell,
                      height: cell,
                      background: isFrozen
                        ? "repeating-linear-gradient(135deg, #bfe3f7 0 3px, #e3f3fc 3px 6px)"
                        : lvl < 0
                          ? "var(--empty)"
                          : palette[lvl],
                      boxShadow: isSelected
                        ? "0 0 0 2px var(--ink)"
                        : isToday
                          ? "0 0 0 1.5px var(--pencil)"
                          : undefined,
                    }}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {hover && (
        // Fixed to the viewport so the scroll container can't clip it.
        <div
          className="pointer-events-none fixed z-50 -translate-y-full rounded-md bg-ink px-2.5 py-1.5 text-xs whitespace-nowrap text-paper shadow-lg"
          style={{
            left: hover.x,
            top: hover.y - 8,
            transform: `translate(${
              typeof window !== "undefined" && hover.x > window.innerWidth - 140
                ? "-100%"
                : hover.x < 140
                  ? "0"
                  : "-50%"
            }, -100%)`,
          }}
        >
          <strong className="font-semibold">
            {data[hover.key] ? formatMinutes(data[hover.key]) : frozen?.has(hover.key) ? "Frozen ❄" : "Nothing logged"}
          </strong>{" "}
          on {fromKey(hover.key).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
        </div>
      )}

      {showLegend && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pl-8 text-xs text-pencil">
          <span>
            {activeDays} {activeDays === 1 ? "day" : "days"} with learning in the last {weeks === 53 ? "year" : `${weeks} weeks`}
          </span>
          <span className="flex items-center gap-1">
            Less
            <span className="rounded-[2px]" style={{ width: cell, height: cell, background: "var(--empty)" }} />
            {palette.map((c) => (
              <span key={c} className="rounded-[2px]" style={{ width: cell, height: cell, background: c }} />
            ))}
            More
          </span>
        </div>
      )}
    </div>
  );
}
