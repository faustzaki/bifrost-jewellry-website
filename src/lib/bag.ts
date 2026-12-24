"use client";

import { useSyncExternalStore } from "react";
import { type Line, MAX_LINES, MAX_QUANTITY, lineId, priceLine } from "./order";

const KEY = "bifrost-bag";
const EMPTY: Line[] = [];
const listeners = new Set<() => void>();
let raw: string | null = null;
let lines = EMPTY;

function snapshot() {
  let now: string | null = null;
  try {
    now = localStorage.getItem(KEY);
  } catch {
    return lines; // storage blocked: the bag lives until the page closes
  }
  if (now !== raw) {
    raw = now;
    try {
      // Whatever is stored may be old or edited by hand, so keep only what the catalogue still knows.
      const stored: unknown = JSON.parse(now ?? "[]");
      lines = Array.isArray(stored)
        ? stored.filter((l): l is Line => !!l && !!priceLine(l)).slice(0, MAX_LINES)
        : EMPTY;
    } catch {
      lines = EMPTY;
    }
  }
  return lines;
}

function save(next: Line[]) {
  lines = next;
  raw = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, raw);
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    removeEventListener("storage", listener);
  };
}

export const useBag = () => useSyncExternalStore(subscribe, snapshot, () => EMPTY);

export const bag = {
  /** Returns false when the bag is full. */
  add(line: Omit<Line, "quantity">) {
    const now = snapshot();
    const id = lineId(line);
    if (now.some((l) => lineId(l) === id)) {
      save(now.map((l) => (lineId(l) === id ? { ...l, quantity: Math.min(MAX_QUANTITY, l.quantity + 1) } : l)));
    } else {
      if (now.length >= MAX_LINES) return false;
      save([...now, { ...line, quantity: 1 }]);
    }
    return true;
  },
  setQuantity(id: string, quantity: number) {
    save(snapshot().flatMap((l) => (lineId(l) !== id ? [l] : quantity > 0 ? [{ ...l, quantity }] : [])));
  },
  clear() {
    save([]);
  },
};
