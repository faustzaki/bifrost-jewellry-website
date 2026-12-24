"use client";

import { useEffect } from "react";

let poppedAt = -1e9;

/** A followed link always opens at the top of its page, also when that page is already open or was left half-read. */
export function ScrollStart() {
  useEffect(() => {
    if (!location.hash && performance.now() - poppedAt > 1500 && scrollY > 0) scrollTo({ top: 0, behavior: "instant" });

    const popped = () => {
      poppedAt = performance.now();
    };
    const clicked = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.("a");
      if (!link || link.target || link.origin !== location.origin || link.hash) return;
      poppedAt = -1e9;
      if (link.pathname === location.pathname) scrollTo({ top: 0, behavior: "smooth" });
    };
    addEventListener("popstate", popped);
    addEventListener("click", clicked, true);
    return () => {
      removeEventListener("popstate", popped);
      removeEventListener("click", clicked, true);
    };
  }, []);
  return null;
}
