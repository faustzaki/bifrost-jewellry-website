import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { PieceFigure } from "@/components/piece-figure";
import { SampleNotice } from "@/components/sample-notice";
import { fromPrice, pieces } from "@/lib/catalog";
import { formatIDR } from "@/lib/money";

export const metadata: Metadata = {
  title: "Pieces",
  description: "Rings, bands and pendants with natural and lab-grown diamonds.",
};

export default function PiecesPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-[100rem] px-5 py-14 lg:px-12 lg:py-20">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="font-display text-5xl leading-none lg:text-[5.5rem]">Pieces</h1>
          <SampleNotice className="max-w-md" />
        </div>
        <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-20 lg:gap-y-24">
          {pieces.map((p) => (
            <li key={p.slug}>
              <PieceFigure
                as="h2"
                href={`/pieces/${p.slug}`}
                image={p.images[0].src}
                alt={p.images[0].alt}
                name={p.name}
                note={`${p.prices.length > 1 ? "From " : ""}${formatIDR(fromPrice(p).idr)}`}
                sizes="(min-width: 640px) 50vw, 100vw"
              />
            </li>
          ))}
        </ul>
      </div>
    </PageShell>
  );
}
