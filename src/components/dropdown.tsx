"use client";

import { useEffect, useId, useRef, useState } from "react";

export type DropdownProps = {
  /** Marks the field so that a form can find and focus it. */
  field?: string;
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  /** Adds the placeholder as a first choice, for fields that may stay open. */
  optional?: boolean;
  error?: string;
  aside?: React.ReactNode;
  className?: string;
};

/** Select-only combobox: arrows, Home, End, typing, Enter, Escape and Tab all behave like a native select. */
export function Dropdown({
  field,
  label,
  options,
  value,
  onChange,
  placeholder,
  optional,
  error,
  aside,
  className = "",
}: DropdownProps) {
  // Generated ids: Next keeps earlier pages in the document, so fixed ones could collide.
  const base = useId();
  const items = optional ? ["", ...options] : options;
  const [open, setOpen] = useState(false);
  const [up, setUp] = useState(false);
  const [active, setActive] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const typed = useRef({ text: "", at: 0 });

  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  function show(at = Math.max(0, items.indexOf(value))) {
    const box = button.current?.getBoundingClientRect();
    const panel = button.current?.closest("dialog")?.getBoundingClientRect();
    const room = box ? Math.min(innerHeight, panel?.bottom ?? innerHeight) - box.bottom : 999;
    setUp(room < 300 && box !== undefined && box.top > room);
    setActive(at);
    setOpen(true);
  }
  function pick(i: number) {
    onChange(items[i]);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const last = items.length - 1;
    const step: Record<string, number> = {
      ArrowDown: Math.min(last, active + 1),
      ArrowUp: Math.max(0, active - 1),
      PageDown: Math.min(last, active + 8),
      PageUp: Math.max(0, active - 8),
      Home: 0,
      End: last,
    };
    if (e.key in step) {
      e.preventDefault();
      if (open) setActive(step[e.key]);
      else show();
    } else if (e.key === "Enter" || (e.key === " " && !typed.current.text)) {
      e.preventDefault();
      if (open) pick(active);
      else show();
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    } else if (e.key === "Tab" && open) {
      pick(active);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const now = e.timeStamp;
      const text = (now - typed.current.at < 700 ? typed.current.text : "") + e.key.toLowerCase();
      typed.current = { text, at: now };
      setTimeout(() => {
        if (typed.current.at === now) typed.current.text = "";
      }, 700);
      const name = (o: string) => (o || placeholder).toLowerCase();
      // One letter steps through the matches; more letters narrow the search down.
      const from = text.length === 1 && open ? active + 1 : 0;
      const order = [...items.keys()].map((i) => (i + from) % items.length);
      const hit = order.find((i) => name(items[i]).startsWith(text));
      if (hit === undefined) return;
      if (open) setActive(hit);
      else show(hit);
    }
  }

  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-4">
        <span id={`${base}-label`} className="text-sm font-medium" onClick={() => button.current?.focus()}>
          {label}
        </span>
        {aside}
      </div>
      <div className="relative mt-2">
        <button
          ref={button}
          id={base}
          data-field={field}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={`${base}-list`}
          aria-labelledby={`${base}-label ${base}-value`}
          aria-activedescendant={open ? `${base}-${active}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${base}-error` : undefined}
          onClick={() => (open ? setOpen(false) : show())}
          onKeyDown={onKeyDown}
          onBlur={() => setOpen(false)}
          className={`flex h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-sm border bg-surface px-4 text-left transition-colors duration-300 hover:border-accent ${open ? "border-accent" : error ? "border-error" : "border-ink-muted/50"}`}
        >
          <span id={`${base}-value`} className={`truncate ${value ? "" : "text-ink-muted"}`}>
            {value || placeholder}
          </span>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            aria-hidden="true"
            className={`size-4 shrink-0 text-accent transition-transform duration-500 ease-quiet ${open ? "rotate-180" : ""}`}
          >
            <path d="m3 6 5 5 5-5" />
          </svg>
        </button>
        <ul
          ref={list}
          id={`${base}-list`}
          role="listbox"
          aria-labelledby={`${base}-label`}
          data-lenis-prevent
          data-open-list={open || undefined}
          data-up={up || undefined}
          // Keep focus on the button, so a click on an option is not a blur.
          onMouseDown={(e) => e.preventDefault()}
          className={`dropdown absolute inset-x-0 z-20 max-h-64 overflow-y-auto rounded-sm border border-accent bg-surface py-1.5 ${up ? "bottom-full mb-1.5" : "top-full mt-1.5"}`}
        >
          {items.map((o, i) => (
            <li
              key={o}
              id={`${base}-${i}`}
              role="option"
              aria-selected={o === value}
              onClick={() => pick(i)}
              onMouseMove={() => active !== i && setActive(i)}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-3 px-4 transition-colors duration-200 ${i === active ? "bg-accent text-canvas" : ""} ${o ? "" : i === active ? "" : "text-ink-muted"}`}
            >
              {o || placeholder}
              {o === value && <span className="star size-3 shrink-0" />}
            </li>
          ))}
        </ul>
      </div>
      {error && (
        <p id={`${base}-error`} className="mt-2 text-sm text-error">
          {error}
        </p>
      )}
    </div>
  );
}
