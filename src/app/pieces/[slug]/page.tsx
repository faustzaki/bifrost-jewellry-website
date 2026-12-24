import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/page-shell";
import { PieceFigure } from "@/components/piece-figure";
import { PieceView } from "@/components/piece-view";
import { FromPrice } from "@/components/from-price";
import { type Piece, categories, findPiece, pieces } from "@/lib/catalog";

export function generateStaticParams() {
  return pieces.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/pieces/[slug]">): Promise<Metadata> {
  const piece = findPiece((await params).slug);
  return piece ? { title: piece.name, description: piece.description } : {};
}

export default async function PiecePage({ params }: PageProps<"/pieces/[slug]">) {
  const piece = findPiece((await params).slug);
  if (!piece) notFound();

  return (
    <PageShell>
      <div className="mx-auto max-w-[100rem] px-5 lg:px-12">
        <nav aria-label="Breadcrumb" className="py-3 text-sm text-ink-muted lg:py-5">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/pieces" className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">
                Pieces
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href={`/pieces#${piece.category}`}
                className="inline-flex min-h-11 items-center underline-offset-4 hover:underline"
              >
                {categories[piece.category]}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {piece.name}
            </li>
          </ol>
        </nav>
        <PieceView piece={piece} />
        <section aria-labelledby="more" className="border-t border-line py-20 lg:py-28">
          <h2 id="more" className="font-display text-5xl leading-none">
            More pieces
          </h2>
          <ul className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-3">
            {related(piece).map((p) => (
              <li key={p.slug}>
                <PieceFigure
                  href={`/pieces/${p.slug}`}
                  image={p.images[0].src}
                  alt={p.images[0].alt}
                  name={p.name}
                  note={<FromPrice piece={p} />}
                  sizes="(min-width: 640px) 33vw, 100vw"
                />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </PageShell>
  );
}

/** Same category first, then what follows in the catalogue. */
function related(piece: Piece) {
  const at = pieces.indexOf(piece);
  const rest = [...pieces.slice(at + 1), ...pieces.slice(0, at)];
  return [
    ...rest.filter((p) => p.category === piece.category),
    ...rest.filter((p) => p.category !== piece.category),
  ].slice(0, 3);
}
