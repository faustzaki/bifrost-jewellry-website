import { type RefObject, useId } from "react";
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
}: {
  value: Metal;
  onChange: (metal: Metal) => void;
  options?: Metal[];
}) {
  // Pages that were left stay in the document, so a fixed name would tie their choices together.
  const name = useId();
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
        className={`relative grid size-6 place-items-center rounded-full outline-offset-4 transition-[box-shadow,scale] duration-500 ease-quiet before:absolute before:-inset-[5px] before:rounded-full before:border before:transition-[scale,opacity,border-color] before:duration-500 before:ease-quiet peer-focus-visible:outline-2 peer-focus-visible:outline-offset-8 peer-focus-visible:outline-accent ${
          value === id
            ? "before:scale-100 before:border-accent before:opacity-100"
            : "before:scale-75 before:border-transparent before:opacity-0"
        }`}
        style={{ backgroundColor: metals[id].swatch }}
      >
        <span
          className={`star size-3 text-accent transition-[scale,rotate] duration-500 ease-quiet ${value === id ? "" : "-rotate-90 scale-0"}`}
        />
      </span>
      <span className="sr-only">{metals[id].label}</span>
    </label>
  ));
}
