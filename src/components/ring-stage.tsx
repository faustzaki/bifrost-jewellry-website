"use client";

import { useCallback, useRef, useState } from "react";
import { clamp, mix, smooth } from "@/lib/motion";
import { defaultRing, type Metal } from "@/lib/ring/config";
import type { Pose } from "@/lib/ring/scene";
import { RingCanvas, type RingHandle } from "./ring-canvas";
import { MetalPicker, TurnButton } from "./ring-controls";

// One view per chapter: whole ring, then Cut, Color, Clarity, Carat.
const poses: Pose[] = [
  { turn: 34, lift: 16, distance: 8.6, height: 0.42, offset: 0.2, tint: 0 },
  { turn: 80, lift: 58, distance: 4.3, height: 1.3, offset: 0.2, tint: 0 },
  { turn: 150, lift: 24, distance: 3.9, height: 1.28, offset: -0.2, tint: 0.55 },
  { turn: 214, lift: 80, distance: 2.9, height: 1.42, offset: 0.2, tint: 0 },
  { turn: 360, lift: 7, distance: 7.8, height: 0.46, offset: -0.2, tint: 0 },
];
const mobilePose: Pose = { turn: 34, lift: 26, distance: 8.3, height: 0.36, offset: 0, tint: 0 };
const restPose = (_: number, desktop: boolean) => (desktop ? poses[0] : mobilePose);

function poseAt(progress: number): Pose {
  const at = clamp(progress) * (poses.length - 1);
  const i = Math.min(poses.length - 2, Math.floor(at));
  const t = smooth(at - i);
  const keys = Object.keys(poses[0]) as (keyof Pose)[];
  return Object.fromEntries(keys.map((k) => [k, mix(poses[i][k], poses[i + 1][k], t)])) as Pose;
}

export function RingStage({ children }: { children: React.ReactNode }) {
  const section = useRef<HTMLDivElement>(null);
  const ring = useRef<RingHandle>(null);
  const [config, setConfig] = useState(defaultRing);
  const scrollPose = useCallback(() => {
    const box = section.current?.getBoundingClientRect();
    return box && poseAt(-box.top / Math.max(1, box.height - innerHeight));
  }, []);

  return (
    <div ref={section} className="relative">
      <div className="relative h-[82svh] desk:sticky desk:top-0 desk:h-screen">
        <RingCanvas
          ref={ring}
          config={config}
          pose={restPose}
          scrollPose={scrollPose}
          label="Solitaire ring with a round brilliant diamond, shown in 3D"
        />
        <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 items-center rounded-full bg-canvas/90 px-1 desk:bottom-8">
          <TurnButton ring={ring} by={-45} />
          <fieldset className="flex">
            <legend className="sr-only">Metal</legend>
            <MetalPicker value={config.metal} onChange={(metal: Metal) => setConfig((c) => ({ ...c, metal }))} />
          </fieldset>
          <TurnButton ring={ring} by={45} />
        </div>
      </div>
      {children}
    </div>
  );
}
