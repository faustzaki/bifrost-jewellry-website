/** Small signals between the piece page, the header and the checkout panel. */
const OPEN = "bifrost:checkout";
const LANDED = "bifrost:landed";
const REVEAL = "bifrost:reveal-header";

const on = (name: string) => (listener: () => void) => {
  addEventListener(name, listener);
  return () => removeEventListener(name, listener);
};

export const openCheckout = () => dispatchEvent(new Event(OPEN));
export const onOpenCheckout = on(OPEN);
export const onLanded = on(LANDED);
export const onRevealHeader = on(REVEAL);

/** A picture of the piece flies along an arc into the bag, which gives a small nod as it lands. */
export function flyToBag(from: HTMLElement) {
  dispatchEvent(new Event(REVEAL));
  const target = [...document.querySelectorAll<HTMLElement>("[data-bag]")].find((el) => el.offsetParent);
  const picture = from.querySelector("img");
  if (!target || !picture || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    dispatchEvent(new Event(LANDED));
    return;
  }
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  // The header may still be sliding in, so aim at where the bag comes to rest.
  const header = target.closest("header")?.getBoundingClientRect();
  const end = { x: b.left + b.width / 2, y: b.top + b.height / 2 - (header ? header.top : 0) };
  // Start from the visible part of the picture; if it is scrolled away, from just below the screen edge nearest to it.
  const top = Math.max(a.top, 0);
  const bottom = Math.min(a.bottom, innerHeight);
  const size = Math.min(a.width * 0.6, 260);
  const start = {
    x: a.left + a.width / 2,
    y: bottom - top > 80 ? (top + bottom) / 2 : a.bottom < innerHeight / 2 ? size / 2 : innerHeight - size / 2,
  };

  const lane = document.createElement("div");
  const card = document.createElement("img");
  card.src = picture.currentSrc || picture.src;
  card.alt = "";
  lane.setAttribute("aria-hidden", "true");
  Object.assign(lane.style, {
    position: "fixed",
    left: `${start.x - size / 2}px`,
    top: `${start.y - size / 2}px`,
    width: `${size}px`,
    height: `${size}px`,
    zIndex: "60",
    pointerEvents: "none",
  });
  Object.assign(card.style, {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: "50%",
    boxShadow: "0 0 0 1px #faf8f5, 0 0 0 2px #183580",
  });
  lane.append(card);
  document.body.append(lane);

  // Sideways and upwards run on different curves; together they make the arc.
  const duration = 1100;
  lane.animate([{ transform: "none" }, { transform: `translateX(${end.x - start.x}px)` }], {
    duration,
    easing: "cubic-bezier(0.55, 0, 0.6, 1)",
    fill: "forwards",
  });
  const rise = end.y - start.y;
  const flight = card.animate(
    [
      { transform: "scale(0.7)", opacity: 0, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      { transform: "scale(1)", opacity: 1, offset: 0.25, easing: "cubic-bezier(0.45, 0, 0.7, 0.8)" },
      { transform: `translateY(${rise * 0.72}px) scale(0.52)`, opacity: 1, offset: 0.7, easing: "ease-out" },
      { transform: `translateY(${rise}px) scale(0.1)`, opacity: 0.9 },
    ],
    { duration, fill: "forwards" },
  );
  const done = () => {
    lane.remove();
    dispatchEvent(new Event(LANDED));
  };
  flight.finished.then(done, done);
}
