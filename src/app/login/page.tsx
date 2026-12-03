import Link from "next/link";
import AuthForm from "./AuthForm";

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { mode } = await searchParams;
  const isSignup = mode === "signup";

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 px-6 py-16">
      <div className="space-y-1 text-center">
        <Link href="/" className="text-sm font-semibold text-emerald-600">▦ Squares</Link>
        <h1 className="text-2xl font-bold">{isSignup ? "Start your grid" : "Welcome back"}</h1>
      </div>

      <div className="card">
        <AuthForm mode={isSignup ? "signup" : "signin"} />
      </div>

      <p className="text-center text-sm text-muted">
        {isSignup ? (
          <>Already have an account? <Link className="underline" href="/login">Log in</Link></>
        ) : (
          <>New here? <Link className="underline" href="/login?mode=signup">Create an account</Link></>
        )}
      </p>
    </main>
  );
}
