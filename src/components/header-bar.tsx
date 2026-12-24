"use client";

import { useEffect, useRef, useState } from "react";
import { onRevealHeader } from "@/lib/checkout-panel";

/**
 * Leaves while reading down, returns on the way up. Over a dark hero it is transparent at the very top.
 * --bar holds its visible height, so that other pinned elements can make room.
 */
export function HeaderBar({ overlay, children }: { overlay: boolean; children: React.ReactNode }) {
  const bar = useRef<HTMLElement>(null);
  const [top, setTop] = useState(true);
  const [away, setAway] = useState(false);

  useEffect(() => {
    let last = scrollY;
    let holdUntil = 0;
    const update = () => {
      const y = Math.max(0, scrollY);
      setTop(y < 24);
      if (y < 24) setAway(false);
      else if (Math.abs(y - last) > 6 && performance.now() > holdUntil) setAway(y > last);
      last = y;
    };
    update();
    addEventListener("scroll", update, { passive: true });
    const off = onRevealHeader(() => {
      holdUntil = performance.now() + 1800;
      setAway(false);
    });
    return () => {
      removeEventListener("scroll", update);
      off();
    };
  }, []);

  useEffect(() => {
    const height = away ? 0 : (bar.current?.offsetHeight ?? 0);
    document.documentElement.style.setProperty("--bar", `${height}px`);
  }, [away, top]);

  const clear = overlay && top;
  return (
    <header
      ref={bar}
      data-solid={clear ? undefined : ""}
      onFocusCapture={() => setAway(false)}
      className={`group/bar fixed inset-x-0 top-0 z-30 border-b transition-[translate,background-color,color,border-color] duration-500 ease-quiet ${away ? "-translate-y-full" : ""} ${clear ? "on-dark border-transparent text-canvas" : "border-line bg-canvas text-ink"}`}
    >
      {children}
    </header>
  );
}
