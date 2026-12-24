"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { type Origin, origins } from "@/lib/catalog";
import { clamp } from "@/lib/motion";
import { CARAT, bands, defaultRing, metals, shapes, widths, type Metal, type RingConfig } from "@/lib/ring/config";
import type { Pose } from "@/lib/ring/scene";
import { Choices, SizeSelect } from "./fields";
import { RingCanvas, type RingHandle } from "./ring-canvas";
import { MetalPicker, TurnButton } from "./ring-controls";

type Design = RingConfig & { origin: Origin; size: string; engraving: string };

const sizes = Array.from({ length: 17 }, (_, i) => 3 + i / 2);
const ENGRAVING_MAX = 20;

function read(params: URLSearchParams): Design {
  const pick = <T extends string>(key: string, options: Record<T, unknown>, fallback: T) => {
    const value = params.get(key);
    return value !== null && Object.hasOwn(options, value) ? (value as T) : fallback;
  };
  const carat = Number(params.get("carat") ?? NaN);
  const size = params.get("size") ?? "";
  return {
    metal: pick("metal", metals, defaultRing.metal),
    shape: pick("shape", shapes, defaultRing.shape),
    width: pick("width", widths, defaultRing.width),
    band: pick("band", bands, defaultRing.band),
    origin: pick("origin", origins, "natural"),
    carat: Number.isFinite(carat) ? Math.round(clamp(carat, CARAT.min, CARAT.max) * 10) / 10 : 1.5,
    size: sizes.includes(Number(size)) && size ? size : "",
    engraving: (params.get("engraving") ?? "").slice(0, ENGRAVING_MAX),
  };
}

function toQuery(d: Design) {
  const all = {
    shape: d.shape,
    carat: d.carat.toFixed(1),
    origin: d.origin,
    metal: d.metal,
    band: d.band,
    width: d.width,
    size: d.size,
    engraving: d.engraving.trim(),
  };
  return new URLSearchParams(Object.entries(all).filter(([, v]) => v)).toString();
}

const views = { ring: "Whole ring", stone: "Stone" };

export function RingDesigner() {
  const params = useSearchParams();
  const [design, setDesign] = useState(() => read(new URLSearchParams(params)));
  const [view, setView] = useState<keyof typeof views>("ring");
  const [copied, setCopied] = useState<"" | "done" | "failed">("");
  const ring = useRef<RingHandle>(null);

  const pose = useCallback(
    (stoneY: number, desktop: boolean): Pose =>
      view === "stone"
        ? { turn: 20, lift: 56, distance: 4, height: stoneY, offset: 0, tint: 0 }
        : { turn: 34, lift: 24, distance: desktop ? 7.8 : 8.2, height: desktop ? 0.38 : 0.28, offset: 0, tint: 0 },
    [view],
  );

  function change(part: Partial<Design>) {
    const next = { ...design, ...part };
    setDesign(next);
    setCopied("");
    history.replaceState(null, "", `?${toQuery(next)}`);
  }

  const summary: [string, string][] = [
    ["Stone", `${shapes[design.shape]}, ${design.carat.toFixed(1)} ct, ${origins[design.origin].toLowerCase()}`],
    ["Metal", metals[design.metal].label],
    ["Band", `${bands[design.band]}, ${widths[design.width].toLowerCase()}`],
    ["Size", design.size ? `US ${design.size}` : "Not sure yet"],
    ["Engraving", design.engraving.trim() || "None"],
  ];

  async function copy() {
    const text = [
      "Bifrost Jewellery, ring design",
      ...summary.map(([k, v]) => `${k}: ${v}`),
      `${location.origin}/custom?${toQuery(design)}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
  }

  const { metal, shape, carat, width, band } = design;

  return (
    <div className="mx-auto max-w-[100rem] lg:grid lg:grid-cols-12 lg:gap-8 lg:px-12">
      <div className="sticky top-0 z-10 h-[44svh] border-b border-line bg-canvas lg:col-span-7 lg:h-[calc(100vh-5.5rem)] lg:border-0">
        <RingCanvas
          ref={ring}
          config={{ metal, shape, carat, width, band }}
          pose={pose}
          label={`Your ring: ${shapes[shape].toLowerCase()} diamond of ${carat.toFixed(1)} carat in ${metals[metal].label.toLowerCase()}`}
        />
        <div className="absolute bottom-1 left-1/2 flex -translate-x-1/2 items-center rounded-full bg-canvas/90 px-1 whitespace-nowrap lg:bottom-8">
          <TurnButton ring={ring} by={-45} />
          <fieldset className="flex gap-5 px-3">
            <legend className="sr-only">View</legend>
            {(Object.entries(views) as [keyof typeof views, string][]).map(([id, label]) => (
              <label key={id} className="cursor-pointer">
                <input
                  type="radio"
                  name="view"
                  checked={view === id}
                  onChange={() => setView(id)}
                  className="peer sr-only"
                />
                <span className="inline-flex min-h-11 items-center text-sm text-ink-muted underline decoration-transparent underline-offset-8 transition-colors duration-300 hover:text-ink peer-checked:text-ink peer-checked:decoration-ink peer-focus-visible:outline-2 peer-focus-visible:outline-gold-deep">
                  {label}
                </span>
              </label>
            ))}
          </fieldset>
          <TurnButton ring={ring} by={45} />
        </div>
      </div>

      <div className="px-5 py-10 lg:col-span-4 lg:col-start-9 lg:px-0 lg:py-20">
        <h1 className="font-display text-5xl leading-none">Design a ring</h1>
        <p className="mt-5 text-ink-muted">
          Start with the stone and work down to the band. The ring changes as you choose.
        </p>

        <form className="mt-10 grid gap-9" onSubmit={(e) => e.preventDefault()}>
          <Choices
            legend="Stone shape"
            name="shape"
            value={shape}
            options={shapes}
            onChange={(v) => change({ shape: v })}
          />
          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="carat" className="text-sm font-medium">
                Carat weight
              </label>
              <output htmlFor="carat" className="text-lg tabular-nums">
                {carat.toFixed(1)} ct
              </output>
            </div>
            <input
              id="carat"
              type="range"
              min={CARAT.min}
              max={CARAT.max}
              step={CARAT.step}
              value={carat}
              aria-valuetext={`${carat.toFixed(1)} carat`}
              onChange={(e) => change({ carat: Number(e.target.value) })}
              className="mt-2 h-11 w-full cursor-pointer accent-ink"
            />
          </div>
          <Choices
            legend="Diamond origin"
            name="origin"
            value={design.origin}
            options={origins}
            onChange={(v) => change({ origin: v })}
          />
          <fieldset>
            <legend className="text-sm font-medium">
              Metal: <span className="font-normal text-ink-muted">{metals[metal].label}</span>
            </legend>
            <div className="-ml-2.5 mt-1 flex">
              <MetalPicker value={metal} onChange={(v: Metal) => change({ metal: v })} />
            </div>
          </fieldset>
          <Choices legend="Band" name="band" value={band} options={bands} onChange={(v) => change({ band: v })} />
          <Choices
            legend="Band width"
            name="width"
            value={width}
            options={widths}
            onChange={(v) => change({ width: v })}
          />
          <SizeSelect sizes={sizes} value={design.size} onChange={(size) => change({ size })} />
          <div>
            <label htmlFor="engraving" className="text-sm font-medium">
              Engraving inside the band (optional)
            </label>
            <input
              id="engraving"
              value={design.engraving}
              maxLength={ENGRAVING_MAX}
              autoComplete="off"
              aria-describedby="engraving-help"
              onChange={(e) => change({ engraving: e.target.value })}
              className="mt-3 h-12 w-full rounded-sm border border-ink-muted/50 bg-surface px-4 text-base"
            />
            <p id="engraving-help" className="mt-2 text-sm text-ink-muted">
              Up to {ENGRAVING_MAX} characters. Not shown on the 3D ring.
            </p>
          </div>
        </form>

        <section aria-labelledby="summary" className="mt-12 border-t border-ink pt-8">
          <h2 id="summary" className="font-display text-3xl">
            Your ring
          </h2>
          <dl className="mt-4 text-sm">
            {summary.map(([term, value]) => (
              <div key={term} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-3">
                <dt className="text-ink-muted">{term}</dt>
                <dd className="break-words">{value}</dd>
              </div>
            ))}
            <div className="grid grid-cols-[7rem_1fr] gap-4 py-3">
              <dt className="text-ink-muted">Price</dt>
              <dd>On request</dd>
            </div>
          </dl>
          <button
            type="button"
            onClick={copy}
            className="mt-6 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-ink px-8 text-canvas transition-opacity duration-300 hover:opacity-85"
          >
            Copy design and link
          </button>
          <p role="status" className="mt-4 min-h-10 text-sm text-ink-muted">
            {copied === "done"
              ? "Copied. Anyone with the link sees this exact ring."
              : copied === "failed"
                ? "Copying was blocked. The address bar holds the link to this ring."
                : "Requests cannot be sent from here yet. Keep the link to come back to this ring."}
          </p>
        </section>
      </div>
    </div>
  );
}
