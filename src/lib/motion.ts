/** Desktop with a real pointer. Scroll-linked motion never runs on phones or tablets. */
export const DESKTOP = "(min-width: 1024px) and (hover: hover) and (pointer: fine)";
export const REDUCED = "(prefers-reduced-motion: reduce)";

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
