"use client";

import { useId, useState } from "react";
import { Button } from "./button";
import { Dropdown } from "./dropdown";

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
            <span className="inline-flex min-h-11 items-center rounded-full border border-ink-muted/50 px-5 text-sm transition-colors duration-300 hover:border-accent hover:text-accent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-canvas peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-accent">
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
    <Dropdown
      label={label}
      options={options}
      value={value}
      onChange={onChange}
      placeholder="Not sure yet"
      className="max-w-60"
      optional
      aside={
        guide && (
          <a href="/guides#size" target="_blank" className="link-on text-sm text-ink-muted hover:text-accent">
            Size guide<span className="sr-only"> (opens in a new tab)</span>
          </a>
        )
      }
    />
  );
}

const control =
  "mt-2 h-11 w-full rounded-sm border bg-surface px-4 text-base transition-colors duration-300 hover:border-accent focus:border-accent";

export function TextField({
  id,
  label,
  help,
  value,
  onChange,
  max,
  long,
  error,
  type,
  autoComplete = "off",
  inputMode,
  className = "max-w-sm",
}: {
  id: string;
  label: string;
  help?: string;
  value: string;
  onChange: (value: string) => void;
  max: number;
  long?: boolean | "short";
  error?: string;
  type?: string;
  autoComplete?: string;
  inputMode?: "numeric" | "tel" | "email";
  className?: string;
}) {
  const props = {
    id,
    "data-field": id,
    value,
    maxLength: max,
    autoComplete,
    inputMode,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": [error && `${id}-error`, help && `${id}-help`].filter(Boolean).join(" ") || undefined,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  const edge = error ? "border-error" : "border-ink-muted/50";
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-sm font-medium">
        {label}
      </label>
      {long ? (
        <textarea {...props} rows={long === "short" ? 2 : 5} className={`${control} h-auto py-3 ${edge}`} />
      ) : (
        <input {...props} type={type} className={`${control} ${edge}`} />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-error">
          {error}
        </p>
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
  const heading = useId();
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
    <section aria-labelledby={heading} className="mount mt-14 px-6 pb-6 pt-8 sm:px-8">
      <span
        aria-hidden="true"
        className="star absolute left-1/2 top-0 size-7 -translate-1/2 bg-accent outline-8 outline-canvas"
      />
      <h2 id={heading} className="font-display text-3xl">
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
      <Button wide onClick={copy} className="mt-6">
        {copyLabel}
      </Button>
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
