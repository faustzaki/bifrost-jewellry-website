"use client";

import { useState } from "react";

/** One choice from a short list, as a row of outlined options. */
export function Choices<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string;
  name: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-3 flex flex-wrap gap-2">
        {(Object.entries(options) as [T, string][]).map(([id, label]) => (
          <label key={id} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={id}
              checked={value === id}
              onChange={() => onChange(id)}
              className="peer sr-only"
            />
            <span className="inline-flex min-h-11 items-center rounded-full border border-ink-muted/50 px-5 text-sm transition-colors duration-300 hover:border-ink peer-checked:border-accent peer-checked:bg-accent peer-checked:text-canvas peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent">
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SizeSelect({
  label,
  options,
  guide,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  guide?: boolean;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="size" className="text-sm font-medium">
          {label}
        </label>
        {guide && (
          <a
            href="/guides#size"
            target="_blank"
            className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
          >
            Size guide<span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </div>
      <select
        id="size"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${control} cursor-pointer`}
      >
        <option value="">Not sure yet</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}

const control = "mt-3 h-12 w-full rounded-sm border border-ink-muted/50 bg-surface px-4 text-base";

export function TextField({
  id,
  label,
  help,
  value,
  onChange,
  max,
  long,
}: {
  id: string;
  label: string;
  help?: string;
  value: string;
  onChange: (value: string) => void;
  max: number;
  long?: boolean;
}) {
  const props = {
    id,
    value,
    maxLength: max,
    autoComplete: "off",
    "aria-describedby": help ? `${id}-help` : undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {long ? (
        <textarea {...props} rows={5} className={`${control} h-auto py-3`} />
      ) : (
        <input {...props} className={control} />
      )}
      {help && (
        <p id={`${id}-help`} className="mt-2 text-sm text-ink-muted">
          {help}
        </p>
      )}
    </div>
  );
}

/** Summary of what was chosen, with a button that copies it as text. */
export function CopySummary({
  title,
  rows,
  copyLabel,
  copied: copiedText,
  text,
}: {
  title: string;
  rows: [string, string][];
  copyLabel: string;
  copied: string;
  text: () => string;
}) {
  const [state, setState] = useState<{ for: string; ok: boolean }>();
  const key = JSON.stringify(rows);
  const current = state?.for === key ? state : undefined;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text());
      setState({ for: key, ok: true });
    } catch {
      setState({ for: key, ok: false });
    }
  }

  return (
    <section aria-labelledby="summary" className="mt-12 border-t border-ink pt-8">
      <h2 id="summary" className="font-display text-3xl">
        {title}
      </h2>
      <dl className="mt-4 text-sm">
        {rows.map(([term, value]) => (
          <div key={term} className="grid grid-cols-[7rem_1fr] gap-4 border-b border-line py-3 last:border-0">
            <dt className="text-ink-muted">{term}</dt>
            <dd className="break-words whitespace-pre-line">{value}</dd>
          </div>
        ))}
      </dl>
      <button
        type="button"
        onClick={copy}
        className="mt-6 flex min-h-12 w-full cursor-pointer items-center justify-center rounded-full bg-accent px-8 text-canvas transition-opacity duration-300 hover:opacity-85"
      >
        {copyLabel}
      </button>
      <p role="status" className="mt-4 min-h-10 text-sm text-ink-muted">
        {current
          ? current.ok
            ? copiedText
            : "Copying was blocked by the browser. You can still select the summary above."
          : "Requests cannot be sent from here yet."}
      </p>
    </section>
  );
}
