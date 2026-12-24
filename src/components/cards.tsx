import { useId } from "react";

/** One choice out of a few, each with a line of explanation. */
export function Cards<T extends string>({
  legend,
  value,
  options,
  onChange,
  className = "sm:grid-cols-2",
}: {
  legend: string;
  value: T;
  options: Record<T, { label: string; text: string; aside?: string }>;
  onChange: (value: T) => void;
  className?: string;
}) {
  const name = useId();
  return (
    <fieldset className={`grid gap-3 ${className}`}>
      <legend className="sr-only">{legend}</legend>
      {(Object.entries(options) as [T, { label: string; text: string; aside?: string }][]).map(([id, o]) => (
        <label
          key={id}
          className="cursor-pointer rounded-sm border border-ink-muted/50 bg-surface px-4 py-3 transition-colors duration-300 hover:border-accent has-checked:border-accent has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            name={name}
            value={id}
            checked={value === id}
            onChange={() => onChange(id)}
            className="sr-only"
          />
          <span className={`flex items-center justify-between gap-2 font-medium ${value === id ? "text-accent" : ""}`}>
            {o.label}
            <span
              className={`star size-3.5 shrink-0 transition-transform duration-500 ease-quiet ${value === id ? "" : "-rotate-90 scale-0"}`}
            />
          </span>
          <span className="mt-0.5 block text-sm leading-snug text-ink-muted">{o.text}</span>
          {o.aside && <span className="mt-1 block text-sm tabular-nums">{o.aside}</span>}
        </label>
      ))}
    </fieldset>
  );
}

/** A titled part of a form, with the star of the emblem. */
export function Part({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={title} className="grid grid-cols-1 gap-4">
      <div className="flex items-center gap-3">
        <span className="star size-3.5 text-accent" />
        <h3 className="text-base font-medium">{title}</h3>
        <span className="h-px flex-1 bg-line" />
        {aside}
      </div>
      {children}
    </section>
  );
}
