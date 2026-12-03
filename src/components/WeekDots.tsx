import { fromKey } from "@/lib/dates";

// Seven small squares, Mon–Sun, filled for days with learning.
export default function WeekDots({
  days,
  active,
  todayKey,
  color = "var(--leaf)",
  size = 14,
  labels = false,
}: {
  days: string[];
  active: Set<string>;
  todayKey: string;
  color?: string;
  size?: number;
  labels?: boolean;
}) {
  return (
    <div className="flex gap-1" aria-label={`${active.size} of 7 days this week`}>
      {days.map((d) => {
        const on = active.has(d);
        const future = d > todayKey;
        return (
          <div key={d} className="flex flex-col items-center gap-1">
            <span
              className="block rounded-[3px] border"
              style={{
                width: size,
                height: size,
                background: on ? color : "transparent",
                borderColor: on ? color : "var(--rule-strong)",
                borderStyle: future ? "dashed" : "solid",
              }}
            />
            {labels && (
              <span className="text-[10px] text-pencil">
                {fromKey(d).toLocaleDateString(undefined, { weekday: "narrow" })}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
