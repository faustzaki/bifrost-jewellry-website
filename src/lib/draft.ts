"use client";

import { useSyncExternalStore } from "react";
import type { Customer } from "./order-schema";

// The filled-in form, between checkout and confirmation. It stays in this tab and goes when the tab closes.
const KEY = "bifrost-draft";
const listeners = new Set<() => void>();
let raw: string | null = null;
let draft: Customer | null = null;

function snapshot() {
  let now: string | null;
  try {
    now = sessionStorage.getItem(KEY);
  } catch {
    return draft;
  }
  if (now !== raw) {
    raw = now;
    try {
      draft = now ? (JSON.parse(now) as Customer) : null;
    } catch {
      draft = null;
    }
  }
  return draft;
}

export function saveDraft(next: Customer | null) {
  draft = next;
  raw = next && JSON.stringify(next);
  try {
    if (raw) sessionStorage.setItem(KEY, raw);
    else sessionStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};
export const useDraft = () => useSyncExternalStore(subscribe, snapshot, () => null);
