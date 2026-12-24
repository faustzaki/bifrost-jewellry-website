"use client";

import { useEffect, useRef, useState } from "react";
import { DESKTOP, REDUCED, clamp, mix, smooth } from "@/lib/motion";
import type { Metal, Pose, Ring } from "@/lib/ring/scene";

const swatches: { id: Metal; label: string; color: string }[] = [
  { id: "yellow", label: "Yellow gold", color: "#d9ae6c" },
  { id: "rose", label: "Rose gold", color: "#d9a48c" },
  { id: "platinum", label: "Platinum", color: "#c9c7c2" },
];

// One view per chapter: whole ring, then Cut, Color, Clarity, Carat.
const poses: Pose[] = [
  { turn: 34, lift: 16, distance: 8.6, height: 0.42, offset: 0.2, tint: 0 },
  { turn: 80, lift: 58, distance: 4.3, height: 1.3, offset: 0.2, tint: 0 },
  { turn: 150, lift: 24, distance: 3.9, height: 1.28, offset: -0.2, tint: 0.55 },
  { turn: 214, lift: 80, distance: 2.9, height: 1.42, offset: 0.2, tint: 0 },
  { turn: 360, lift: 7, distance: 7.8, height: 0.46, offset: -0.2, tint: 0 },
];
const mobilePose: Pose = { turn: 34, lift: 26, distance: 8.3, height: 0.36, offset: 0, tint: 0 };

function poseAt(progress: number): Pose {
  const at = clamp(progress) * (poses.length - 1);
  const i = Math.min(poses.length - 2, Math.floor(at));
  const t = smooth(at - i);
  const a = poses[i];
  const b = poses[i + 1];
  return Object.fromEntries(
    (Object.keys(a) as (keyof Pose)[]).map((k) => [k, mix(a[k], b[k], t)]),
  ) as Pose;
}

export function RingStage({ children }: { children: React.ReactNode }) {
  const section = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const ring = useRef<Ring>(undefined);
  const wake = useRef<() => void>(undefined);
  const turnBy = useRef<(degrees: number) => void>(undefined);
  const chosen = useRef<Metal>("yellow");
  const [metal, setMetal] = useState<Metal>("yellow");
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  useEffect(() => {
    const el = canvas.current;
    const root = section.current;
    if (!el || !root) return;
    const abort = new AbortController();
    const desktop = matchMedia(DESKTOP);
    const reduced = matchMedia(REDUCED);
    let raf = 0;
    let visible = false;
    let last = 0;
    let drag = 0; // degrees added by hand
    let dragTarget = 0;
    let current: Pose | undefined;
    let held: { x: number } | undefined;

    const frame = (now: number) => {
      raf = 0;
      const r = ring.current;
      if (!r || !visible) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const still = reduced.matches;
      const scrolling = desktop.matches && !still;

      let goal: Pose;
      if (scrolling) {
        const box = root.getBoundingClientRect();
        goal = poseAt(-box.top / Math.max(1, box.height - innerHeight));
      } else {
        goal = desktop.matches ? poses[0] : mobilePose;
        if (!still && !held) dragTarget += dt * 9;
      }
      const ease = still ? 1 : 1 - Math.exp(-dt * 7);
      drag = mix(drag, dragTarget, still ? 1 : 1 - Math.exp(-dt * 9));
      const from = current ?? goal;
      let moving = Math.abs(dragTarget - drag) > 0.02;
      const next = { ...goal };
      for (const k of Object.keys(goal) as (keyof Pose)[]) {
        next[k] = mix(from[k], goal[k], ease);
        if (Math.abs(next[k] - goal[k]) > 0.001) moving = true;
      }
      current = next;
      const settling = r.render({ ...next, turn: next.turn + drag }, still ? 1 : 1 - Math.exp(-dt * 6));
      // Draw only while something changes: an idle page costs nothing.
      if (moving || settling || (!scrolling && !still)) raf = requestAnimationFrame(frame);
    };
    const queue = () => {
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    wake.current = queue;
    turnBy.current = (degrees) => {
      dragTarget += degrees;
      queue();
    };

    const size = new ResizeObserver(() => {
      ring.current?.resize(el.clientWidth, el.clientHeight);
      queue();
    });
    size.observe(el);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      queue();
    });
    seen.observe(el);

    // The 3D code and model load with the first scroll towards it.
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        try {
          const { createRing } = await import("@/lib/ring/scene");
          const made = await createRing(el, !desktop.matches, abort.signal);
          if (abort.signal.aborted) return made.dispose();
          ring.current = made;
          made.setMetal(chosen.current);
          made.resize(el.clientWidth, el.clientHeight);
          queue();
          setState("ready");
        } catch {
          if (!abort.signal.aborted) setState("failed");
        }
      },
      { rootMargin: "-1px" },
    );
    near.observe(root);

    const down = (e: PointerEvent) => {
      if (e.button) return;
      held = { x: e.clientX };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!held) return;
      dragTarget += (e.clientX - held.x) * 0.45;
      held.x = e.clientX;
      queue();
    };
    const up = () => {
      held = undefined;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    addEventListener("scroll", queue, { passive: true });

    return () => {
      abort.abort();
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
      near.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      removeEventListener("scroll", queue);
      ring.current?.dispose();
      ring.current = undefined;
    };
  }, []);

  function choose(next: Metal) {
    chosen.current = next;
    setMetal(next);
    ring.current?.setMetal(next);
    wake.current?.();
  }

  const arrow =
    "grid size-11 cursor-pointer place-items-center text-ink-muted transition-colors duration-300 hover:text-ink";

  return (
    <div ref={section} className="relative">
      <div className="relative h-[82svh] desk:sticky desk:top-0 desk:h-screen">
        <canvas
          ref={canvas}
          role="img"
          aria-label="Solitaire ring with a round brilliant diamond, shown in 3D"
          className={`absolute inset-0 size-full cursor-grab touch-pan-y transition-opacity duration-1000 active:cursor-grabbing ${state === "ready" ? "opacity-100" : "opacity-0"}`}
        />
        {state === "failed" && (
          <p className="absolute inset-0 grid place-items-center px-8 text-center text-ink-muted">
            The 3D view needs WebGL, which this browser has turned off.
          </p>
        )}
        <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center rounded-full bg-canvas/90 px-1 desk:bottom-8">
          <button type="button" className={arrow} aria-label="Turn ring left" onClick={() => turnBy.current?.(-45)}>
            <Chevron />
          </button>
          <fieldset className="flex">
            <legend className="sr-only">Metal</legend>
            {swatches.map((s) => (
              <label key={s.id} className="grid size-11 cursor-pointer place-items-center" title={s.label}>
                <input
                  type="radio"
                  name="metal"
                  value={s.id}
                  checked={metal === s.id}
                  onChange={() => choose(s.id)}
                  className="peer sr-only"
                />
                <span
                  className="size-6 rounded-full ring-1 ring-transparent ring-offset-4 ring-offset-canvas transition-shadow duration-300 peer-checked:ring-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-8 peer-focus-visible:outline-gold-deep"
                  style={{ backgroundColor: s.color }}
                />
                <span className="sr-only">{s.label}</span>
              </label>
            ))}
          </fieldset>
          <button type="button" className={arrow} aria-label="Turn ring right" onClick={() => turnBy.current?.(45)}>
            <Chevron flip />
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}

function Chevron({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" className={`size-4 ${flip ? "rotate-180" : ""}`}>
      <path d="M10 3 5 8l5 5" />
    </svg>
  );
}
