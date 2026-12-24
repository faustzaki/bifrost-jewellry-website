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
            <span className="inline-flex min-h-11 items-center rounded-full border border-ink-muted/50 px-5 text-sm transition-colors duration-300 hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-canvas peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-gold-deep">
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SizeSelect({
  sizes,
  value,
  onChange,
}: {
  sizes: number[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor="ring-size" className="text-sm font-medium">
          Ring size (US)
        </label>
        <a
          href="/guides#size"
          target="_blank"
          className="text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          Size guide<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
      <select
        id="ring-size"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-3 h-12 w-full cursor-pointer rounded-sm border border-ink-muted/50 bg-surface px-4 text-base"
      >
        <option value="">Not sure yet</option>
        {sizes.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
    </div>
  );
}
