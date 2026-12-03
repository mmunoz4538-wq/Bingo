"use client";

import { useState } from "react";
import { addDays, fromKey, startOfWeek, toKey } from "@/lib/dates";
import { PALETTES } from "@/lib/colors";
import { formatMinutes } from "@/lib/stats";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function level(minutes: number): number {
  if (minutes <= 0) return -1;
  if (minutes < 15) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  return 3;
}

type Props = {
  data: Record<string, number>;
  color: string;
  todayKey: string;
  selected: string | null;
  onSelect: (key: string) => void;
  /** Oldest month you can page back to (YYYY-MM-DD inside it) */
  earliest?: string;
};

// One month of big daily squares, with the minutes written inside each one.
export default function MonthCalendar({ data, color, todayKey, selected, onSelect, earliest }: Props) {
  const today = fromKey(todayKey);
  const [offset, setOffset] = useState(0); // 0 = this month, -1 = last month…
  const palette = PALETTES[color] ?? PALETTES.green;

  const first = new Date(today.getFullYear(), today.getMonth() + offset, 1);
  const last = new Date(first.getFullYear(), first.getMonth() + 1, 0);
  const gridStart = startOfWeek(first);
  const cells: Date[] = [];
  for (let d = gridStart; d <= last || cells.length % 7 !== 0; d = addDays(d, 1)) cells.push(d);

  const monthKeys = cells.filter((d) => d.getMonth() === first.getMonth()).map(toKey);
  const monthMinutes = monthKeys.reduce((a, k) => a + (data[k] ?? 0), 0);
  const monthDays = monthKeys.filter((k) => (data[k] ?? 0) > 0).length;
  const canGoBack = !earliest || toKey(first) > earliest.slice(0, 8) + "01";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          className="btn-quiet h-9 w-9 p-0"
          aria-label="Previous month"
          disabled={!canGoBack}
          onClick={() => setOffset((o) => o - 1)}
        >
          ‹
        </button>
        <h3 className="font-display min-w-40 text-center text-xl font-bold">
          {first.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
        </h3>
        <button
          type="button"
          className="btn-quiet h-9 w-9 p-0"
          aria-label="Next month"
          disabled={offset >= 0}
          onClick={() => setOffset((o) => o + 1)}
        >
          ›
        </button>
        <span className="ml-auto text-sm text-pencil">
          {monthDays} {monthDays === 1 ? "day" : "days"}, {formatMinutes(monthMinutes)}
        </span>
      </div>

      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {WEEKDAYS.map((w) => (
          <div key={w} className="pb-1 text-center text-xs font-medium text-pencil">
            <span className="hidden sm:inline">{w}</span>
            <span className="sm:hidden">{w[0]}</span>
          </div>
        ))}
        {cells.map((d) => {
          const key = toKey(d);
          const inMonth = d.getMonth() === first.getMonth();
          const future = key > todayKey;
          const minutes = data[key] ?? 0;
          const lvl = level(minutes);
          const isToday = key === todayKey;
          const isSelected = key === selected;
          if (!inMonth) return <span key={key} aria-hidden />;
          return (
            <button
              key={key}
              type="button"
              disabled={future}
              onClick={() => onSelect(key)}
              aria-pressed={isSelected}
              aria-label={`${d.toDateString()}: ${minutes ? formatMinutes(minutes) : "nothing logged"}`}
              className={`relative flex aspect-square flex-col justify-between rounded-lg p-1.5 text-left transition sm:p-2 ${
                future ? "cursor-default border border-dashed border-rule-strong" : "hover:-translate-y-0.5"
              }`}
              style={{
                background: future ? "transparent" : lvl < 0 ? "var(--empty)" : palette[lvl],
                color: lvl >= 2 ? "white" : "var(--ink)",
                boxShadow: isSelected
                  ? "0 0 0 3px var(--ink)"
                  : isToday
                    ? "0 0 0 2px var(--pencil)"
                    : lvl >= 0
                      ? `0 2px 0 ${palette[3]}`
                      : undefined,
              }}
            >
              <span className={`text-xs font-semibold sm:text-sm ${future ? "text-pencil/60" : ""}`}>{d.getDate()}</span>
              {minutes > 0 && (
                <span className="font-display hidden text-sm leading-none font-bold sm:block">
                  {formatMinutes(minutes).replace(" min", "m").replace(" h", "h")}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
