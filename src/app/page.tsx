import Link from "next/link";
import DemoGrid from "@/components/DemoGrid";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-10 px-6 py-16 text-center">
      <div className="space-y-4">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Show up for what you&apos;re learning.
        </h1>
        <p className="mx-auto max-w-xl text-lg text-muted">
          Log a study session, fill a square. Watch your consistency grow — and
          see what your friends are learning too.
        </p>
      </div>

      <div className="card w-full overflow-x-auto">
        <DemoGrid />
      </div>

      <div className="flex gap-3">
        <Link href="/login?mode=signup" className="btn">
          Start your grid
        </Link>
        <Link href="/login" className="btn-ghost">
          Log in
        </Link>
      </div>
    </main>
  );
}
