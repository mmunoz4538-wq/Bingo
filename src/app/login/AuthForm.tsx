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
        <label className="block space-y-1.5">
          <span className="text-sm font-medium">Username</span>
          <input name="username" required className="input" placeholder="ana_learns" autoComplete="username" />
          <span className="block text-xs text-pencil">3–20 characters: letters, numbers or _</span>
        </label>
      )}
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Email</span>
        <input name="email" type="email" required className="input" autoComplete="email" />
      </label>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Password</span>
        <input
          name="password"
          type="password"
          required
          minLength={6}
          className="input"
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
        />
        {mode === "signup" && <span className="block text-xs text-pencil">At least 6 characters</span>}
      </label>

      {state.error && <p className="text-sm text-danger" role="alert">{state.error}</p>}
      {state.message && <p className="text-sm text-leaf-deep dark:text-leaf" role="status">{state.message}</p>}

      <button className="btn w-full py-3" disabled={pending}>
        {pending ? (mode === "signup" ? "Creating account…" : "Logging in…") : mode === "signup" ? "Create account" : "Log in"}
      </button>
    </form>
  );
}
