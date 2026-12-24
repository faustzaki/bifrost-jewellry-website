import type { Line } from "./order";

/** Small signals between the piece page, the header and the checkout panel. */
const OPEN = "bifrost:checkout";
const ADDED = "bifrost:added";

export const openCheckout = () => dispatchEvent(new Event(OPEN));
export const announceAdded = (line: Omit<Line, "quantity">) => dispatchEvent(new CustomEvent(ADDED, { detail: line }));

export function onOpenCheckout(listener: () => void) {
  addEventListener(OPEN, listener);
  return () => removeEventListener(OPEN, listener);
}
export function onAdded(listener: (line: Omit<Line, "quantity">) => void) {
  const handle = (e: Event) => listener((e as CustomEvent<Omit<Line, "quantity">>).detail);
  addEventListener(ADDED, handle);
  return () => removeEventListener(ADDED, handle);
}
