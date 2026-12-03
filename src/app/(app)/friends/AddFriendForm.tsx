"use client";

import { useActionState, useState } from "react";
import { sendFriendRequest, type FriendFormState } from "./actions";

export default function AddFriendForm({ myUsername }: { myUsername: string }) {
  const [state, action, pending] = useActionState<FriendFormState, FormData>(sendFriendRequest, {});
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    const url = `${window.location.origin}/u/${myUsername}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy your profile link:", url);
    }
  }

  return (
    <div className="space-y-4">
      <form action={action} className="space-y-2">
        <label htmlFor="friend-username" className="text-sm font-medium">
          Add a friend by username
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-pencil">@</span>
            <input
              id="friend-username"
              name="username"
              required
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="ana_learns"
              className="input pl-7"
            />
          </div>
          <button className="btn" disabled={pending}>
            {pending ? "Sending…" : "Send request"}
          </button>
        </div>
        {state.error && <p className="text-sm text-danger" role="alert">{state.error}</p>}
        {state.message && <p className="text-sm text-leaf-deep dark:text-leaf" role="status">{state.message}</p>}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-4 text-sm">
        <span className="text-pencil">
          You&apos;re <strong className="text-ink">@{myUsername}</strong>
        </span>
        <button type="button" onClick={copyLink} className="btn-quiet py-1.5">
          {copied ? "Link copied" : "Copy my profile link"}
        </button>
      </div>
    </div>
  );
}
