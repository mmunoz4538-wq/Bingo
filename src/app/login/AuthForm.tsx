"use client";

import { useActionState } from "react";
import { signIn, signUp, type AuthState } from "./actions";

export default function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(
    mode === "signup" ? signUp : signIn,
    {},
  );

  return (
    <form action={action} className="space-y-4">
      {mode === "signup" && (
        <label className="block space-y-1 text-sm">
          <span>Username</span>
          <input name="username" required className="input" placeholder="ana_learns" autoComplete="username" />
        </label>
      )}
      <label className="block space-y-1 text-sm">
        <span>Email</span>
        <input name="email" type="email" required className="input" autoComplete="email" />
      </label>
      <label className="block space-y-1 text-sm">
        <span>Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          className="input"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
        />
      </label>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.message && <p className="text-sm text-emerald-600">{state.message}</p>}

      <button className="btn w-full" disabled={pending}>
        {pending ? "…" : mode === "signup" ? "Create account" : "Log in"}
      </button>
    </form>
  );
}
