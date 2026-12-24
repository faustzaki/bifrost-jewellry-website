import type { Metadata } from "next";
import Link from "next/link";
import { FromPrice } from "@/components/from-price";
import { PageShell } from "@/components/page-shell";
import { PieceFigure } from "@/components/piece-figure";
import { SampleNotice } from "@/components/sample-notice";
import { type Category, categories, inCategory } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Jewellery",
  description:
    "Rings, necklaces, bracelets, earrings, piercings, grills, glasses, custom chains and objects, and loose stones.",
};

export default function PiecesPage() {
  const list = Object.entries(categories) as [Category, string][];
  return (
    <PageShell>
      <div className="mx-auto max-w-[100rem] px-5 pt-14 lg:px-12 lg:pt-20">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="font-display text-5xl leading-none lg:text-[5.5rem]">Jewellery</h1>
          <SampleNotice className="max-w-md" />
        </div>
      </div>
      <nav aria-label="Categories" className="sticky top-0 z-10 mt-8 border-b border-line bg-canvas lg:mt-12">
        <ul className="mx-auto flex max-w-[100rem] gap-7 overflow-x-auto px-5 text-sm [scrollbar-width:none] lg:gap-9 lg:px-12">
          {list.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                className="inline-flex min-h-12 items-center whitespace-nowrap text-ink-muted transition-colors duration-300 hover:text-accent"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {/* A category is as wide as it has pieces, so small ones share a row. */}
      <div className="mx-auto max-w-[100rem] gap-x-8 px-5 pb-20 lg:grid lg:grid-cols-3 lg:px-12 lg:pb-32">
        {list.map(([id, label]) => {
          const items = inCategory(id);
          const [span, columns] = layout[items.length > 4 ? 3 : items.length];
          return (
            <section
              key={id}
              id={id}
              aria-labelledby={`${id}-title`}
              className={`${late.has(id) ? "lg:order-2" : ""} scroll-mt-12 pt-14 lg:pt-20 ${span}`}
            >
              <h2 id={`${id}-title`} className="font-display text-4xl leading-none text-accent lg:text-5xl">
                {label}
              </h2>
              <ul className={`mt-8 grid gap-x-8 gap-y-12 lg:mt-10 lg:gap-y-16 ${columns}`}>
                {items.map((p) => (
                  <li key={p.slug}>
                    <PieceFigure
                      href={`/pieces/${p.slug}`}
                      image={p.images[0].src}
                      alt={p.images[0].alt}
                      name={p.name}
                      note={<FromPrice piece={p} />}
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        <section aria-labelledby="own-title" className="pt-14 lg:order-1 lg:pt-20">
          <h2 id="own-title" className="font-display text-4xl leading-none text-accent lg:text-5xl">
            Something else
          </h2>
          <p className="mt-8 max-w-xs text-ink-muted lg:mt-10">
            Anything that can hold a stone can be made to order, in diamond, ruby, emerald or sapphire.
          </p>
          <Link
            href="/custom/brief"
            className="mt-8 inline-flex min-h-12 items-center rounded-full bg-accent px-8 text-canvas transition-opacity duration-300 hover:opacity-85"
          >
            Start a custom piece
          </Link>
        </section>
      </div>
    </PageShell>
  );
}

/** Section width and inner columns, by number of pieces. */
const layout: Record<number, [string, string]> = {
  1: ["", ""],
  2: ["lg:col-span-2", "sm:grid-cols-2"],
  3: ["lg:col-span-3", "sm:grid-cols-2 lg:grid-cols-3"],
  4: ["lg:col-span-3", "sm:grid-cols-2 lg:grid-cols-4"],
};

const late = new Set<Category>(["custom", "stones"]);
