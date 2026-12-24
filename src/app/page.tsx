import Image from "next/image";
import boutique from "@/assets/boutique.jpg";
import hero from "@/assets/hero.jpg";
import stones from "@/assets/stones.jpg";
import Link from "next/link";
import { FromPrice } from "@/components/from-price";
import { ButtonLink } from "@/components/button";
import { HeroVideo } from "@/components/hero-video";
import { Bridge, StarRule } from "@/components/ornament";
import { PageShell } from "@/components/page-shell";
import { PieceFigure } from "@/components/piece-figure";
import { RingStage } from "@/components/ring-stage";
import { SampleNotice } from "@/components/sample-notice";
import { type Category, categories, findPiece } from "@/lib/catalog";

const container = "mx-auto max-w-[100rem] px-5 lg:px-12";
const h2 = "font-display text-5xl leading-none lg:text-[4rem]";

const chapters = [
  {
    term: "Cut",
    text: "How well the facets return light. Of the four, it is the one shaped by a person, and the one you notice first.",
    side: "left",
  },
  {
    term: "Color",
    text: "How close the stone is to colorless, graded from D down to Z.",
    aside: "Here the stone carries a trace of warmth. Keep scrolling and it clears.",
    side: "right",
  },
  {
    term: "Clarity",
    text: "What can be seen inside it. Most marks need ten-times magnification to find.",
    side: "left",
  },
  {
    term: "Carat",
    text: "Its weight, not its width. One carat is a fifth of a gram.",
    side: "right",
  },
] as const;

export default function Home() {
  return (
    <PageShell overlay>
      <section className="on-dark relative h-svh min-h-[34rem] overflow-hidden bg-night text-canvas">
        <HeroVideo>
          <Image
            src={hero}
            alt="Gold solitaire ring standing in still, dark water"
            priority
            sizes="100vw"
            className="hero-media"
          />
        </HeroVideo>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-night to-transparent lg:hidden" />
        <div className={`${container} pointer-events-none relative flex h-full flex-col justify-end pb-8 lg:pb-12`}>
          <h1 className="font-display text-[3.25rem] leading-[0.95] sm:text-7xl lg:text-[clamp(4rem,6.2vw,5.5rem)]">
            <span className="line">
              <span>Diamonds,</span>
            </span>{" "}
            <span className="line">
              <span>chosen quietly</span>
            </span>
          </h1>
          <p className="settle mt-5 max-w-[19rem] text-canvas/85 sm:max-w-sm lg:mt-7 lg:text-lg">
            Fine jewellery with natural and lab-grown diamonds, and the origin of every stone stated plainly.
          </p>
        </div>
      </section>

      <section id="diamond" aria-labelledby="diamond-title">
        <RingStage>
          <div className="pointer-events-none desk:-mt-[100vh]">
            <div className={`${container} py-16 desk:flex desk:h-screen desk:items-center desk:py-0`}>
              <div className="max-w-md">
                <h2 id="diamond-title" className={h2}>
                  Know the stone
                </h2>
                <p className="mt-6 text-lg text-ink-muted">
                  Every diamond is described by the same four measures. Turn the ring, change its metal, and look
                  closer.
                </p>
              </div>
            </div>
            {chapters.map((c) => (
              <div
                key={c.term}
                className={`${container} border-t border-line py-8 desk:flex desk:h-screen desk:items-center desk:border-0 desk:py-0 ${c.side === "right" ? "desk:justify-end" : ""}`}
              >
                <div className="grid max-w-sm grid-cols-[6.5rem_1fr] items-baseline desk:block">
                  <h3 className="font-display text-3xl text-accent desk:text-[5.5rem] desk:leading-none">{c.term}</h3>
                  <div className="text-ink-muted desk:mt-6 desk:text-lg">
                    <p>{c.text}</p>
                    {"aside" in c && (
                      <p className="mt-3 hidden motion-reduce:hidden desk:motion-safe:block">{c.aside}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </RingStage>
      </section>

      <section id="collections" className={`${container} py-24 lg:py-40`}>
        <div className="grid gap-y-14 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0">
          <div className="lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:pt-10">
            <h2 className={h2}>Collections</h2>
            <p className="mt-6 max-w-xs text-lg text-ink-muted">
              From a single stone on a plain band to a full diamond chain.
            </p>
            <SampleNotice className="mt-6 max-w-xs" />
          </div>
          <div className="lg:col-span-7 lg:col-start-1 lg:row-span-2 lg:row-start-1">
            <HomePiece slug="solitaire-ring" drift={5} sizes="(min-width: 1024px) 56vw, 100vw" />
          </div>
          <div className="lg:col-span-4 lg:col-start-9 lg:row-start-2 lg:self-end">
            <HomePiece slug="cuban-star-chain" drift={6} sizes="(min-width: 1024px) 32vw, 100vw" />
          </div>
          <div className="lg:col-span-5 lg:col-start-3 lg:mt-24">
            <HomePiece slug="tennis-bracelet" drift={6} sizes="(min-width: 1024px) 40vw, 100vw" />
          </div>
        </div>
        <nav aria-label="All categories" className="mt-20 lg:mt-40">
          <ul className="border-t border-line md:grid md:grid-cols-3 md:gap-x-8 md:border-0">
            {(Object.keys(categories) as Category[]).map((id) => (
              <li key={id} className="border-b border-line md:border-t md:border-b-0">
                <Link
                  href={`/pieces#${id}`}
                  className="row-link min-h-16 font-display text-3xl leading-tight transition-colors duration-300 hover:text-accent lg:min-h-24"
                >
                  <span className="star" />
                  <span>{categories[id]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section aria-labelledby="custom-title" className="on-dark bg-navy text-canvas">
        <div className={`${container} grid gap-12 py-20 lg:grid-cols-12 lg:items-end lg:gap-8 lg:py-32`}>
          <div className="lg:col-span-4 lg:self-center">
            <h2 id="custom-title" className={h2}>
              If it can hold a stone, we can set it
            </h2>
            <p className="mt-6 max-w-sm text-lg text-canvas/80">
              Chains with your name, grills, glasses, a belt buckle, the back of your phone. Made once, for you.
            </p>
            <ButtonLink href="/custom/brief" light className="mt-9">
              Start a custom piece
            </ButtonLink>
          </div>
          {[
            { slug: "diamond-grills", span: "lg:col-span-4", drift: 5 },
            { slug: "diamond-phone-case", span: "lg:col-span-3 lg:col-start-10", drift: 6 },
          ].map(({ slug, span, drift }) => (
            <div key={slug} className={span}>
              <HomePiece slug={slug} drift={drift} sizes="(min-width: 1024px) 33vw, 100vw" dark />
            </div>
          ))}
        </div>
      </section>

      <section id="origin" aria-labelledby="origin-title" className="relative">
        <div data-open className="relative overflow-hidden bg-night text-canvas lg:h-[112vh]">
          <div className="relative aspect-[4/3] overflow-hidden lg:absolute lg:inset-0 lg:aspect-auto">
            <Image
              src={stones}
              alt="Loose round brilliant diamonds on dark stone"
              fill
              sizes="100vw"
              placeholder="blur"
              className="object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-night to-transparent max-lg:h-1/4" />
          </div>
          <div
            className={`${container} relative flex h-full flex-col justify-end gap-10 pb-20 pt-8 lg:flex-row lg:items-end lg:justify-between lg:pb-24`}
          >
            <h2 id="origin-title" className={`${h2} max-w-md`}>
              Natural or lab-grown
            </h2>
            <dl className="grid max-w-2xl gap-8 sm:grid-cols-2 lg:gap-12">
              <div>
                <dt className="font-display text-2xl">Natural</dt>
                <dd className="mt-2 text-canvas/85">
                  Formed deep in the earth, most of them more than a billion years ago.
                </dd>
              </div>
              <div>
                <dt className="font-display text-2xl">Lab-grown</dt>
                <dd className="mt-2 text-canvas/85">
                  Grown above ground in weeks. The same crystal, with the same hardness.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="stones-title" className={`${container} pb-24 pt-20 lg:pb-40 lg:pt-32`}>
        <StarRule className="mb-16 lg:mb-24" />
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="stones-title" className={h2}>
            Ruby, emerald, sapphire
          </h2>
          <p className="max-w-md text-lg text-ink-muted">
            Loose or set. Each one can take the place of the diamond in any ring you design.
          </p>
        </div>
        <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-3 lg:mt-20">
          {["loose-ruby", "loose-emerald", "loose-sapphire"].map((slug) => (
            <li key={slug}>
              <HomePiece slug={slug} drift={4} sizes="(min-width: 640px) 33vw, 100vw" />
            </li>
          ))}
        </ul>
      </section>

      <section id="boutique" aria-labelledby="boutique-title" className="relative overflow-hidden bg-line lg:h-screen">
        <div
          data-parallax="5"
          className="relative aspect-[5/4] lg:absolute lg:inset-x-0 lg:-top-[7%] lg:aspect-auto lg:h-[114%]"
        >
          <Image
            src={boutique}
            alt="Ring displayed on a plinth inside an arched plaster niche"
            fill
            sizes="100vw"
            placeholder="blur"
            className="object-cover max-lg:object-[18%_50%]"
          />
        </div>
        <div className={`${container} relative flex h-full items-center py-16 lg:justify-end lg:py-0`}>
          <div className="max-w-md lg:w-[34vw]">
            <Bridge className="mb-8 w-28 text-accent lg:w-36" />
            <h2 id="boutique-title" className={h2}>
              Visit the boutique
            </h2>
            <p className="mt-6 text-lg text-ink">
              See the pieces in person, at your own pace. Online appointment booking is not open yet.
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}

function HomePiece({ slug, drift, sizes, dark }: { slug: string; drift: number; sizes: string; dark?: boolean }) {
  const piece = findPiece(slug);
  if (!piece) throw new Error(`Unknown piece: ${slug}`);
  return (
    <PieceFigure
      image={piece.images[0].src}
      alt={piece.images[0].alt}
      href={`/pieces/${slug}`}
      name={piece.name}
      note={<FromPrice piece={piece} />}
      drift={drift}
      sizes={sizes}
      dark={dark}
    />
  );
}
