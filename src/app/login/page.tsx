import Link from "next/link";
import AuthForm from "./AuthForm";
import { Wordmark } from "@/components/Logo";
import DemoCard from "@/components/DemoCard";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { mode } = await searchParams;
  const isSignup = mode === "signup";

  return (
    <div className="grid flex-1 md:grid-cols-2">
      <div className="flex flex-col bg-sheet px-6 py-6 sm:px-12">
        <Link href="/" aria-label="Bingo home">
          <Wordmark />
        </Link>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-8 py-12">
          <div className="space-y-2">
            <h1 className="font-display text-4xl font-bold tracking-tight">
              {isSignup ? "Start your card" : "Welcome back"}
            </h1>
            <p className="text-pencil">
              {isSignup
                ? "Pick a username your friends will recognize."
                : "Log in to fill today's square."}
            </p>
          </div>

          <AuthForm mode={isSignup ? "signup" : "signin"} />

          <p className="text-sm text-pencil">
            {isSignup ? (
              <>Already have an account? <Link className="font-medium text-ink underline" href="/login">Log in</Link></>
            ) : (
              <>New to Bingo? <Link className="font-medium text-ink underline" href="/login?mode=signup">Create an account</Link></>
            )}
          </p>
        </div>
      </div>

      <div className="graph-paper hidden items-center justify-center border-l border-rule-strong p-12 md:flex">
        <DemoCard />
      </div>
    </div>
  );
}
