"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import BingoBall from "@/components/BingoBall";
import { useTodayKey } from "@/lib/useToday";
import { addDays, fromKey, toKey } from "@/lib/dates";
import {
  acceptChallenge,
  createChallenge,
  deleteChallenge,
  leaveChallenge,
  type ChallengeFormState,
} from "./actions";
import type { Challenge, Profile } from "@/lib/types";

type Props = { challenges: Challenge[]; friends: Profile[]; me: string };

const PRESETS = [
  { length: 7, target: 5, label: "1 week" },
  { length: 14, target: 10, label: "2 weeks" },
  { length: 30, target: 20, label: "30 days" },
];

function shortDate(key: string) {
  return fromKey(key).toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function ChallengesView({ challenges, friends, me }: Props) {
  const todayKey = useTodayKey();
  if (!todayKey) return <div className="min-h-[40vh]" aria-busy />;

  const invites = challenges.filter((c) => c.members.find((m) => m.user_id === me)?.status === "invited");
  const joined = challenges.filter((c) => c.members.find((m) => m.user_id === me)?.status === "joined");
  const active = joined.filter((c) => c.ends_on >= todayKey);
  const finished = joined.filter((c) => c.ends_on < todayKey);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      <div className="min-w-0 space-y-6">
        {invites.map((c) => (
          <div key={c.id} className="sheet sticker flex flex-wrap items-center gap-4 border-ink p-5">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-pencil">
                @{c.members.find((m) => m.user_id === c.owner)?.username} invited you
              </p>
              <h2 className="font-display text-xl font-bold">{c.name}</h2>
              <p className="text-sm text-pencil">
                Learn on {c.target_days} of {daysBetween(c.starts_on, c.ends_on)} days, {shortDate(c.starts_on)} to{" "}
                {shortDate(c.ends_on)}
              </p>
            </div>
            <form action={acceptChallenge}>
              <input type="hidden" name="id" value={c.id} />
              <button className="btn">Join</button>
            </form>
            <form action={leaveChallenge}>
              <input type="hidden" name="id" value={c.id} />
              <button className="btn-quiet">Decline</button>
            </form>
          </div>
        ))}

        {active.length === 0 && invites.length === 0 && (
          <div className="sheet p-8 text-center">
            <h2 className="font-display text-2xl font-bold">No challenges yet</h2>
            <p className="mt-1 text-pencil">Start one with your friends using the form.</p>
          </div>
        )}

        {active.map((c) => (
          <Board key={c.id} c={c} me={me} todayKey={todayKey} />
        ))}

        {finished.length > 0 && (
          <section className="space-y-4">
            <h2 className="font-display text-xl font-bold">Finished</h2>
            {finished.map((c) => (
              <Board key={c.id} c={c} me={me} todayKey={todayKey} />
            ))}
          </section>
        )}
      </div>

      <aside className="sheet sticker min-w-0 p-5 lg:sticky lg:top-20">
        <CreateForm friends={friends} todayKey={todayKey} />
      </aside>
    </div>
  );
}

function daysBetween(a: string, b: string) {
  return Math.round((fromKey(b).getTime() - fromKey(a).getTime()) / 86_400_000) + 1;
}

function Board({ c, me, todayKey }: { c: Challenge; me: string; todayKey: string }) {
  const length = daysBetween(c.starts_on, c.ends_on);
  const dayKeys = Array.from({ length }, (_, i) => toKey(addDays(fromKey(c.starts_on), i)));
  const daysLeft = dayKeys.filter((d) => d >= todayKey).length;
  const over = c.ends_on < todayKey;
  const members = [...c.members].sort(
    (a, b) => Number(b.status === "joined") - Number(a.status === "joined") || a.username.localeCompare(b.username),
  );
  const winners = members.filter((m) => m.status === "joined" && m.days.length >= c.target_days).length;

  return (
    <article className="sheet sticker overflow-hidden">
      <header className="board flex flex-wrap items-end gap-x-6 gap-y-2 px-5 py-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-2xl font-bold">{c.name}</h3>
          <p className="text-sm text-white/65">
            Learn on {c.target_days} of {length} days, {shortDate(c.starts_on)} to {shortDate(c.ends_on)}
          </p>
        </div>
        <div className="text-right text-sm">
          {over ? (
            <span className="text-white/80">
              {winners} of {members.filter((m) => m.status === "joined").length} made it
            </span>
          ) : (
            <span className="font-display text-xl font-bold">
              {daysLeft} <span className="text-sm font-medium text-white/65">{daysLeft === 1 ? "day left" : "days left"}</span>
            </span>
          )}
        </div>
      </header>

      <ul className="divide-y divide-rule">
        {members.map((m) => {
          const done = m.days.length >= c.target_days;
          const set = new Set(m.days);
          const possible = m.days.length + daysLeft >= c.target_days;
          return (
            <li key={m.user_id} className={`px-5 py-4 ${m.status === "invited" ? "opacity-55" : ""}`}>
              <div className="mb-2.5 flex items-center gap-3">
                <BingoBall username={m.username} size={30} />
                <Link href={`/u/${m.username}`} className="min-w-0 flex-1 truncate font-semibold hover:underline">
                  {m.user_id === me ? "You" : `@${m.username}`}
                </Link>
                {m.status === "invited" ? (
                  <span className="text-sm text-pencil">Invited</span>
                ) : done ? (
                  <span className="font-display text-lg font-bold">
                    <span className="highlight">Done!</span>
                  </span>
                ) : (
                  <span className="text-sm tabular-nums">
                    <strong>{m.days.length}</strong>
                    <span className="text-pencil"> / {c.target_days}</span>
                    {!possible && !over && <span className="text-pencil">, out of reach</span>}
                  </span>
                )}
              </div>
              {m.status === "joined" && (
                <div className="flex flex-wrap gap-[3px]" aria-label={`${m.days.length} of ${length} days`}>
                  {dayKeys.map((d) => (
                    <span
                      key={d}
                      title={shortDate(d)}
                      className="h-3.5 w-3.5 rounded-[3px]"
                      style={{
                        background: set.has(d) ? "var(--leaf)" : d > todayKey ? "transparent" : "var(--empty)",
                        border: d > todayKey ? "1px dashed var(--rule-strong)" : undefined,
                        boxShadow: d === todayKey ? "0 0 0 1.5px var(--pencil)" : undefined,
                      }}
                    />
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <footer className="flex justify-end border-t border-rule px-5 py-3">
        {c.owner === me ? (
          <form action={deleteChallenge}>
            <input type="hidden" name="id" value={c.id} />
            <ConfirmButton label="Delete challenge" />
          </form>
        ) : (
          <form action={leaveChallenge}>
            <input type="hidden" name="id" value={c.id} />
            <ConfirmButton label="Leave challenge" />
          </form>
        )}
      </footer>
    </article>
  );
}

function ConfirmButton({ label }: { label: string }) {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <span className="flex items-center gap-3 text-sm">
      <button className="font-medium text-danger">{label}</button>
      <button type="button" className="text-pencil" onClick={() => setArmed(false)}>
        Keep
      </button>
    </span>
  ) : (
    <button type="button" className="text-sm text-pencil hover:text-ink" onClick={() => setArmed(true)}>
      {label.split(" ")[0]}
    </button>
  );
}

function CreateForm({ friends, todayKey }: { friends: Profile[]; todayKey: string }) {
  const [preset, setPreset] = useState(PRESETS[2]);
  const [target, setTarget] = useState(PRESETS[2].target);
  const [name, setName] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [state, action, pending] = useActionState<ChallengeFormState, FormData>(async (prev, fd) => {
    const r = await createChallenge(prev, fd);
    if (r.ok) {
      setName("");
      setPicked([]);
    }
    return r;
  }, {});

  return (
    <form action={action} className="space-y-5">
      <h2 className="font-display text-xl font-bold">Start a challenge</h2>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Name</span>
        <input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={60}
          required
          placeholder="December study sprint"
          className="input"
        />
      </label>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">How long?</legend>
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.length}
              type="button"
              className="chip"
              data-on={preset.length === p.length}
              onClick={() => {
                setPreset(p);
                setTarget(p.target);
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <input type="hidden" name="length" value={preset.length} />
      </fieldset>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Goal</span>
        <span className="flex items-center gap-2 text-sm">
          Learn on
          <select
            name="target"
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            className="input w-auto py-1.5"
          >
            {Array.from({ length: preset.length }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
          of {preset.length} days
        </span>
      </label>

      <fieldset>
        <legend className="mb-2 text-sm font-medium">Invite friends</legend>
        {friends.length === 0 ? (
          <p className="text-sm text-pencil">
            You need friends to start a challenge. <Link href="/friends" className="font-medium text-ink underline">Add some</Link>.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {friends.map((f) => {
              const on = picked.includes(f.id);
              return (
                <label key={f.id} className="cursor-pointer">
                  <input
                    type="checkbox"
                    name="invite"
                    value={f.id}
                    checked={on}
                    onChange={() => setPicked(on ? picked.filter((x) => x !== f.id) : [...picked, f.id])}
                    className="peer sr-only"
                  />
                  <span className="chip py-1 pl-1">
                    <BingoBall username={f.username} size={22} />@{f.username}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>

      <input type="hidden" name="starts_on" value={todayKey} />
      {state.error && <p className="text-sm text-danger" role="alert">{state.error}</p>}
      {state.ok && !pending && <p className="text-sm text-leaf-deep dark:text-leaf" role="status">Challenge started. Invites sent.</p>}

      <button className="btn w-full" disabled={pending || friends.length === 0}>
        {pending ? "Starting…" : "Start challenge today"}
      </button>
    </form>
  );
}
