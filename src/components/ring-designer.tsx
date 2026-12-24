"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { type Origin, origins } from "@/lib/catalog";
import { clamp } from "@/lib/motion";
import { CARAT, bands, defaultRing, gems, metals, shapes, widths, type RingConfig } from "@/lib/ring/config";
import type { Pose } from "@/lib/ring/scene";
import { CustomTabs } from "./custom-tabs";
import { Choices, CopySummary, SizeSelect, TextField } from "./fields";
import { RingCanvas, type RingHandle } from "./ring-canvas";
import { MetalPicker, TurnButton } from "./ring-controls";

type Design = RingConfig & { origin: Origin; size: string; engraving: string };

const sizes = Array.from({ length: 17 }, (_, i) => String(3 + i / 2));
const ENGRAVING_MAX = 20;
const gemNames = {
  diamond: gems.diamond.label,
  ruby: gems.ruby.label,
  emerald: gems.emerald.label,
  sapphire: gems.sapphire.label,
};

function read(params: URLSearchParams): Design {
  const pick = <T extends string>(key: string, options: Record<T, unknown>, fallback: T) => {
    const value = params.get(key);
    return value !== null && Object.hasOwn(options, value) ? (value as T) : fallback;
  };
  const carat = Number(params.get("carat") ?? NaN);
  const size = params.get("size") ?? "";
  return {
    gem: pick("gem", gems, defaultRing.gem),
    metal: pick("metal", metals, defaultRing.metal),
    shape: pick("shape", shapes, defaultRing.shape),
    width: pick("width", widths, defaultRing.width),
    band: pick("band", bands, defaultRing.band),
    origin: pick("origin", origins, "natural"),
    carat: Number.isFinite(carat) ? Math.round(clamp(carat, CARAT.min, CARAT.max) * 10) / 10 : 1.5,
    size: sizes.includes(size) ? size : "",
    engraving: (params.get("engraving") ?? "").slice(0, ENGRAVING_MAX),
  };
}

function toQuery({ carat, engraving, ...rest }: Design) {
  const all = { ...rest, carat: carat.toFixed(1), engraving: engraving.trim() };
  return new URLSearchParams(Object.entries(all).filter(([, v]) => v)).toString();
}

const views = { ring: "Whole ring", stone: "Stone" };

export function RingDesigner() {
  const params = useSearchParams();
  const [design, setDesign] = useState(() => read(new URLSearchParams(params)));
  const [view, setView] = useState<keyof typeof views>("ring");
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
    history.replaceState(null, "", `?${toQuery(next)}`);
  }

  const { gem, metal, shape, carat, width, band } = design;
  const summary: [string, string][] = [
    ["Stone", `${gems[gem].label}, ${shapes[shape].toLowerCase()} cut, ${carat.toFixed(1)} ct`],
    ["Origin", origins[design.origin]],
    ["Metal", metals[metal].label],
    ["Band", `${bands[band]}, ${widths[width].toLowerCase()}`],
    ["Size", design.size ? `US ${design.size}` : "Not sure yet"],
    ["Engraving", design.engraving.trim() || "None"],
    ["Price", "On request"],
  ];
  const text = () =>
    [
      "Bifrost Jewellery, ring design",
      ...summary.map(([k, v]) => `${k}: ${v}`),
      `${location.origin}/custom?${toQuery(design)}`,
    ].join("\n");

  return (
    <div className="mx-auto max-w-[100rem] lg:grid lg:grid-cols-12 lg:gap-8 lg:px-12">
      <div className="sticky top-(--bar) z-10 h-[44svh] transition-[top] duration-500 ease-quiet border-b border-line bg-canvas lg:col-span-7 lg:h-[calc(100vh-5.5rem)] lg:border-0">
        <RingCanvas
          ref={ring}
          config={{ gem, metal, shape, carat, width, band }}
          pose={pose}
          label={`Your ring: ${shapes[shape].toLowerCase()} ${gems[gem].label.toLowerCase()} of ${carat.toFixed(1)} carat in ${metals[metal].label.toLowerCase()}`}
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
                <span className="inline-flex min-h-11 items-center text-sm text-ink-muted underline decoration-transparent underline-offset-8 transition-colors duration-300 hover:text-accent peer-checked:text-ink peer-checked:decoration-accent peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                  {label}
                </span>
              </label>
            ))}
          </fieldset>
          <TurnButton ring={ring} by={45} />
        </div>
      </div>

      <div className="px-5 py-10 lg:col-span-4 lg:col-start-9 lg:px-0 lg:py-16">
        <CustomTabs current="ring" />
        <h1 className="mt-8 font-display text-5xl leading-none">Design a ring</h1>
        <p className="mt-5 text-ink-muted">
          Start with the stone and work down to the band. The ring changes as you choose.
        </p>

        <form className="mt-10 grid gap-9" onSubmit={(e) => e.preventDefault()}>
          <Choices legend="Stone" name="gem" value={gem} options={gemNames} onChange={(v) => change({ gem: v })} />
          <Choices legend="Shape" name="shape" value={shape} options={shapes} onChange={(v) => change({ shape: v })} />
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
              className="mt-2 h-11 w-full cursor-pointer accent-accent"
            />
          </div>
          <Choices
            legend="Origin"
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
              <MetalPicker value={metal} onChange={(v) => change({ metal: v })} />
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
          <SizeSelect
            label="Ring size (US)"
            guide
            options={sizes}
            value={design.size}
            onChange={(size) => change({ size })}
          />
          <TextField
            id="engraving"
            label="Engraving inside the band (optional)"
            help={`Up to ${ENGRAVING_MAX} characters. Not shown on the 3D ring.`}
            max={ENGRAVING_MAX}
            value={design.engraving}
            onChange={(engraving) => change({ engraving })}
          />
        </form>

        <CopySummary
          title="Your ring"
          rows={summary}
          text={text}
          copyLabel="Copy design and link"
          copied="Copied. Anyone with the link sees this exact ring."
        />
      </div>
    </div>
  );
}
