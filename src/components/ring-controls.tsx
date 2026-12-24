import type { RefObject } from "react";
import { metals, type Metal } from "@/lib/ring/config";
import type { RingHandle } from "./ring-canvas";

const button =
  "grid size-11 cursor-pointer place-items-center text-ink-muted transition-colors duration-300 hover:text-ink";

export function TurnButton({ ring, by }: { ring: RefObject<RingHandle | null>; by: number }) {
  return (
    <button
      type="button"
      className={button}
      aria-label={by < 0 ? "Turn ring left" : "Turn ring right"}
      onClick={() => ring.current?.turn(by)}
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        aria-hidden="true"
        className={`size-4 ${by > 0 ? "rotate-180" : ""}`}
      >
        <path d="M10 3 5 8l5 5" />
      </svg>
    </button>
  );
}

export function MetalPicker({
  value,
  onChange,
  options = Object.keys(metals) as Metal[],
  name = "metal",
}: {
  value: Metal;
  onChange: (metal: Metal) => void;
  options?: Metal[];
  name?: string;
}) {
  return options.map((id) => (
    <label key={id} className="grid size-11 cursor-pointer place-items-center" title={metals[id].label}>
      <input
        type="radio"
        name={name}
        value={id}
        checked={value === id}
        onChange={() => onChange(id)}
        className="peer sr-only"
      />
      <span
        className="size-6 rounded-full ring-1 ring-transparent ring-offset-4 ring-offset-canvas transition-shadow duration-300 peer-checked:ring-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-8 peer-focus-visible:outline-accent"
        style={{ backgroundColor: metals[id].swatch }}
      />
      <span className="sr-only">{metals[id].label}</span>
    </label>
  ));
}
