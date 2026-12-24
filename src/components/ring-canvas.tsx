"use client";

import { type Ref, useEffect, useImperativeHandle, useRef, useState } from "react";
import { DESKTOP, REDUCED, mix } from "@/lib/motion";
import type { RingConfig } from "@/lib/ring/config";
import type { Pose, Ring } from "@/lib/ring/scene";

export type RingHandle = { turn(degrees: number): void };

type Props = {
  config: RingConfig;
  label: string;
  /** Resting view. Receives the height of the stone. */
  pose: (stoneY: number, desktop: boolean) => Pose;
  /** Desktop only: a view driven by scroll. Without it the ring turns slowly by itself. */
  scrollPose?: () => Pose | undefined;
  className?: string;
  ref?: Ref<RingHandle>;
};

/** The live 3D ring. Loads when it reaches the screen; drag, or use turn(), to rotate it. */
export function RingCanvas({ config, label, pose, scrollPose, className = "", ref }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const ring = useRef<Ring>(undefined);
  const wake = useRef<() => void>(undefined);
  const turnBy = useRef<(degrees: number) => void>(undefined);
  const live = useRef({ config, pose, scrollPose });
  const [state, setState] = useState<"waiting" | "ready" | "failed">("waiting");

  useImperativeHandle(ref, () => ({ turn: (degrees) => turnBy.current?.(degrees) }), []);

  useEffect(() => {
    live.current = { config, pose, scrollPose };
    ring.current?.set(config);
    wake.current?.();
  }, [config, pose, scrollPose]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let gone = false;
    const desktop = matchMedia(DESKTOP);
    const reduced = matchMedia(REDUCED);
    let raf = 0;
    let visible = false;
    let last = 0;
    let drag = 0;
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
      const scrolled = desktop.matches && !still ? live.current.scrollPose?.() : undefined;
      const goal = scrolled ?? live.current.pose(r.stoneY, desktop.matches);
      const idle = !scrolled && !still;
      if (idle && !held) dragTarget += dt * 9;

      const follow = (rate: number) => (still ? 1 : 1 - Math.exp(-dt * rate));
      drag = mix(drag, dragTarget, follow(9));
      let moving = Math.abs(dragTarget - drag) > 0.02;
      const next = { ...goal };
      for (const k of Object.keys(goal) as (keyof Pose)[]) {
        next[k] = mix((current ?? goal)[k], goal[k], follow(7));
        if (Math.abs(next[k] - goal[k]) > 0.001) moving = true;
      }
      current = next;
      const settling = r.render({ ...next, turn: next.turn + drag }, follow(6));
      // Draw only while something changes.
      if (moving || settling || idle) raf = requestAnimationFrame(frame);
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

    let asked = false;
    const load = async () => {
      asked = true;
      try {
        const { createRing } = await import("@/lib/ring/scene");
        if (gone) return;
        const made = createRing(el, !desktop.matches);
        made.set(live.current.config);
        made.resize(el.clientWidth, el.clientHeight);
        ring.current = made;
        queue();
        setState("ready");
      } catch {
        if (!gone) setState("failed");
      }
    };
    // The -1px keeps a canvas that merely touches the screen edge from loading early.
    const seen = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !asked) load();
        queue();
      },
      { rootMargin: "-1px" },
    );
    seen.observe(el);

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
      gone = true;
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      removeEventListener("scroll", queue);
      ring.current?.dispose();
      ring.current = undefined;
    };
  }, []);

  return (
    <div className={`absolute inset-0 ${className}`}>
      <canvas
        ref={canvas}
        role="img"
        aria-label={label}
        className={`absolute inset-0 size-full cursor-grab touch-pan-y transition-opacity duration-1000 active:cursor-grabbing ${state === "ready" ? "opacity-100" : "opacity-0"}`}
      />
      {state === "failed" && (
        <p className="absolute inset-0 grid place-items-center px-8 text-center text-ink-muted">
          The 3D view needs WebGL, which this browser has turned off.
        </p>
      )}
    </div>
  );
}
