"use client";

import { useSyncExternalStore } from "react";
import { toKey } from "./dates";

const noopSubscribe = () => () => {};

/**
 * The viewer's local date as YYYY-MM-DD, or null during server rendering
 * (the server doesn't know the viewer's time zone).
 */
export function useTodayKey(): string | null {
  return useSyncExternalStore(
    noopSubscribe,
    () => toKey(new Date()),
    () => null,
  );
}
