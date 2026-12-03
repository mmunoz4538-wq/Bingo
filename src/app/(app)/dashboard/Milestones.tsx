import type { Milestone } from "@/lib/stats";

// Earned automatically. Shows what you've got plus the next one to aim for.
export default function Milestones({ items }: { items: Milestone[] }) {
  const earned = items.filter((m) => m.earned);
  const next = items.filter((m) => !m.earned).sort((a, b) => b.progress - a.progress)[0];

  return (
    <div className="sheet sticker flex flex-col p-5">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-xl font-bold">Milestones</h2>
        <span className="text-sm text-pencil">
          {earned.length} of {items.length}
        </span>
      </div>

      <ul className="grid grid-cols-7 gap-1.5" aria-label="Milestones">
        {items.map((m) => (
          <li
            key={m.id}
            title={`${m.label}: ${m.detail}`}
            className={`flex aspect-square items-center justify-center rounded-md border text-base ${
              m.earned
                ? "border-ink bg-marker text-ink"
                : "border-dashed border-rule-strong text-pencil/50"
            }`}
          >
            <span aria-hidden>{m.earned ? "★" : "·"}</span>
            <span className="sr-only">
              {m.label}, {m.earned ? "earned" : "not yet"}
            </span>
          </li>
        ))}
      </ul>

      {earned.length > 0 && (
        <p className="mt-4 text-sm">
          Latest: <strong>{earned[earned.length - 1].label}</strong>
        </p>
      )}

      {next && (
        <div className="mt-auto pt-4">
          <div className="mb-1.5 flex justify-between text-sm">
            <span>
              Next: <strong>{next.label}</strong>
            </span>
            <span className="text-pencil tabular-nums">{Math.round(next.progress * 100)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-empty">
            <div className="h-full rounded-full bg-leaf" style={{ width: `${next.progress * 100}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-pencil">{next.detail}</p>
        </div>
      )}
    </div>
  );
}
