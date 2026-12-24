import Link from "next/link";

const tabs = [
  { id: "ring", href: "/custom", label: "Ring" },
  { id: "other", href: "/custom/brief", label: "Anything else" },
] as const;

export function CustomTabs({ current }: { current: "ring" | "other" }) {
  return (
    <nav aria-label="What to make">
      <ul className="flex gap-8 border-b border-line text-sm">
        {tabs.map((t) => (
          <li key={t.id}>
            <Link
              href={t.href}
              aria-current={current === t.id ? "page" : undefined}
              className="-mb-px inline-flex min-h-11 items-center border-b border-transparent text-ink-muted transition-colors duration-300 hover:text-ink aria-[current=page]:border-accent aria-[current=page]:text-ink"
            >
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
