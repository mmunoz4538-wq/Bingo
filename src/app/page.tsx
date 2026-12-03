import Link from "next/link";
import DemoGrid from "@/components/DemoGrid";
import DemoCard from "@/components/DemoCard";
import { Wordmark } from "@/components/Logo";
import ScrollToEnd from "@/components/ScrollToEnd";

const STEPS = [
  {
    title: "Pick what you're learning",
    body: "A language, an instrument, a class. Decide how many days a week you'll show up.",
  },
  {
    title: "Log a session",
    body: "Choose the skill, tap how long, and add a line about what you learned. It takes ten seconds.",
  },
  {
    title: "Fill your card",
    body: "Each day you learn fills a square. Reach your weekly goal and you call Bingo.",
  },
];

const PRINCIPLES = [
  {
    title: "Five minutes counts",
    body: "Any session fills the square. A low bar is how habits survive busy weeks.",
  },
  {
    title: "Forgot to log? Fix it",
    body: "Add yesterday's session today. A missed log isn't a missed day.",
  },
  {
    title: "A fresh card every Monday",
    body: "Weekly goals reset each week, so one bad week doesn't erase a good month.",
  },
];

export default function Home() {
  return (
    <div className="graph-paper flex flex-1 flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-5">
        <Wordmark />
        <Link href="/login" className="btn-quiet">Log in</Link>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-10 pb-20 md:grid-cols-[1.2fr_1fr] md:pt-16">
          <div className="space-y-6">
            <h1 className="font-display text-5xl leading-[0.98] font-extrabold tracking-tight sm:text-7xl">
              Fill a square every day you learn.
            </h1>
            <p className="max-w-lg text-lg text-pencil">
              Bingo tracks the days you show up for what you&apos;re learning, on a grid you&apos;ll
              want to keep filling. Soon you&apos;ll be able to see what your friends are learning too.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/login?mode=signup" className="btn px-6 py-3 text-base">Start your card</Link>
              <Link href="/login" className="btn-quiet px-5 py-3 text-base">I have an account</Link>
            </div>
          </div>
          <div className="flex justify-center md:justify-end">
            <DemoCard />
          </div>
        </section>

        {/* The year */}
        <section className="border-y border-rule-strong bg-sheet">
          <div className="mx-auto max-w-6xl space-y-6 px-6 py-14">
            <div className="max-w-xl space-y-2">
              <h2 className="font-display text-3xl font-bold tracking-tight">A year of showing up</h2>
              <p className="text-pencil">
                Every square is a day. Darker means you spent longer. Hover over one to see the day.
              </p>
            </div>
            <ScrollToEnd className="overflow-x-auto pb-2">
              <DemoGrid />
            </ScrollToEnd>
          </div>
        </section>

        {/* How it works: a real sequence, so it's numbered */}
        <section className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="font-display mb-10 text-3xl font-bold tracking-tight">How it works</h2>
          <ol className="grid gap-10 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="space-y-3">
                <span className="font-display flex h-11 w-11 items-center justify-center rounded-md bg-ink text-lg font-bold text-paper">
                  {i + 1}
                </span>
                <h3 className="font-display text-xl font-semibold">{s.title}</h3>
                <p className="text-pencil">{s.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Principles */}
        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="sheet grid gap-px overflow-hidden bg-rule md:grid-cols-3">
            {PRINCIPLES.map((p) => (
              <div key={p.title} className="space-y-2 bg-sheet p-7">
                <h3 className="font-display text-lg font-semibold">{p.title}</h3>
                <p className="text-pencil">{p.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Closing */}
        <section className="mx-auto max-w-6xl px-6 pb-24 text-center">
          <h2 className="font-display mx-auto max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
            Your first square takes ten seconds.
          </h2>
          <Link href="/login?mode=signup" className="btn mt-8 px-6 py-3 text-base">Start your card</Link>
        </section>
      </main>

      <footer className="border-t border-rule-strong bg-sheet">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6 text-sm text-pencil">
          <Wordmark />
          <span>Made for people learning new things.</span>
        </div>
      </footer>
    </div>
  );
}
