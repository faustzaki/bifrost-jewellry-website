"use client";

import { useEffect } from "react";
import { DESKTOP, REDUCED, clamp, smooth } from "@/lib/motion";

/**
 * Scroll-linked motion for desktop only.
 *   data-parallax="8"  drifts by 8% of its own height while crossing the screen
 *   data-open          opens from an inset frame to full width as it arrives
 * Without this script everything sits in its final, readable place.
 */
export function ScrollMotion() {
  useEffect(() => {
    const desktop = matchMedia(DESKTOP);
    const reduced = matchMedia(REDUCED);
    let stop: (() => void) | undefined;

    function start() {
      const items = [...document.querySelectorAll<HTMLElement>("[data-parallax], [data-open]")].map((el) => ({
        el,
        // Measured on the still parent, so the element's own transform never feeds back.
        frame: el.parentElement as HTMLElement,
        drift: Number(el.dataset.parallax ?? 0),
        open: "open" in el.dataset,
      }));
      let raf = 0;
      const update = () => {
        raf = 0;
        const vh = innerHeight;
        const rects = items.map((i) => i.frame.getBoundingClientRect());
        items.forEach(({ el, drift, open }, i) => {
          const r = rects[i];
          if (r.bottom < -200 || r.top > vh + 200) return;
          if (drift) {
            const p = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
            el.style.transform = `translate3d(0, ${(-p * drift).toFixed(3)}%, 0)`;
          }
          if (open) {
            const p = smooth(clamp(1 - r.top / (vh * 0.85)));
            el.style.clipPath = `inset(${((1 - p) * 9).toFixed(2)}% ${((1 - p) * 24).toFixed(2)}%)`;
          }
        });
      };
      const queue = () => {
        raf ||= requestAnimationFrame(update);
      };
      addEventListener("scroll", queue, { passive: true });
      addEventListener("resize", queue);
      update();

      let gone = false;
      let lenis: { destroy(): void } | undefined;
      import("lenis").then(({ default: Lenis }) => {
        if (!gone) lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.11 });
      });
      return () => {
        gone = true;
        lenis?.destroy();
        cancelAnimationFrame(raf);
        removeEventListener("scroll", queue);
        removeEventListener("resize", queue);
        items.forEach(({ el }) => {
          el.style.transform = "";
          el.style.clipPath = "";
        });
      };
    }

    const sync = () => {
      stop?.();
      stop = desktop.matches && !reduced.matches ? start() : undefined;
    };
    sync();
    desktop.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    return () => {
      desktop.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      stop?.();
    };
  }, []);

  return null;
}
