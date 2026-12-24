"use client";

import Link from "next/link";
import { useBag } from "@/lib/bag";

export function BagLink() {
  const count = useBag().reduce((n, l) => n + l.quantity, 0);
  return (
    <Link
      href="/checkout"
      aria-label={`Bag, ${count} ${count === 1 ? "piece" : "pieces"}`}
      className="bag relative grid size-11 place-items-center"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        aria-hidden="true"
        className="size-6"
      >
        <path d="M5 8.5h14l.8 11.5H4.2z" />
        <path className="bag-handle" d="M8.5 11V7a3.5 3.5 0 0 1 7 0v4" />
      </svg>
      {count > 0 && (
        <span className="absolute right-0 top-0.5 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-accent px-1 text-xs leading-none text-canvas tabular-nums ring-1 ring-canvas/60">
          {count}
        </span>
      )}
    </Link>
  );
}
