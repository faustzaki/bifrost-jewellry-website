import Image, { type StaticImageData } from "next/image";
import bands from "@/assets/bands.jpg";
import boutique from "@/assets/boutique.jpg";
import hero from "@/assets/hero.jpg";
import pendant from "@/assets/pendant.jpg";
import solitaire from "@/assets/solitaire.jpg";
import stones from "@/assets/stones.jpg";
import { HeroVideo } from "@/components/hero-video";
import { RingStage } from "@/components/ring-stage";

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
    <>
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
                  <h3 className="font-display text-3xl text-gold desk:text-[5.5rem] desk:leading-none">{c.term}</h3>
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
        <div className="grid gap-y-16 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-0">
          <div className="lg:col-span-7">
            <Piece
              image={solitaire}
              drift={5}
              name="Solitaires"
              note="A single stone, held simply."
              alt="Gold solitaire ring leaning on a pale plaster step in late sun"
              sizes="(min-width: 1024px) 56vw, 100vw"
            />
          </div>
          <div className="max-lg:order-first lg:col-span-4 lg:col-start-9 lg:pt-10">
            <h2 className={h2}>Collections</h2>
            <p className="mt-6 max-w-xs text-lg text-ink-muted">
              The first pieces are being prepared.
            </p>
            <div className="mt-56 max-lg:hidden">
              <Piece
                image={pendant}
                drift={6}
                name="Pendants"
                note="Light, close to the skin."
                alt="Round diamond pendant on a fine gold chain against plaster"
                sizes="32vw"
              />
            </div>
          </div>
          <div className="lg:hidden">
            <Piece
              image={pendant}
              drift={0}
              name="Pendants"
              note="Light, close to the skin."
              alt="Round diamond pendant on a fine gold chain against plaster"
              sizes="100vw"
            />
          </div>
          <div className="lg:col-span-5 lg:col-start-3 lg:mt-24">
            <Piece
              image={bands}
              drift={6}
              name="Bands"
              note="Made to be worn every day."
              alt="Three stacked bands in platinum, yellow gold and rose gold"
              sizes="(min-width: 1024px) 40vw, 100vw"
            />
          </div>
        </div>
      </section>

      <section aria-labelledby="origin-title" className="relative">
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
            <h2 id="boutique-title" className={h2}>
              Visit the boutique
            </h2>
            <p className="mt-6 text-lg text-ink">
              See the pieces in person, at your own pace. Online appointment booking is not open yet.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}

function Piece({
  image,
  alt,
  name,
  note,
  sizes,
  drift,
}: {
  image: StaticImageData;
  alt: string;
  name: string;
  note: string;
  sizes: string;
  drift: number;
}) {
  return (
    <figure>
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-line">
        <div data-parallax={drift || undefined} className="absolute inset-x-0 -top-[7.5%] h-[115%]">
          <Image src={image} alt={alt} fill sizes={sizes} placeholder="blur" className="object-cover" />
        </div>
      </div>
      <figcaption className="mt-5 flex items-baseline justify-between gap-6">
        <h3 className="font-display text-3xl">{name}</h3>
        <p className="text-sm text-ink-muted">{note}</p>
      </figcaption>
    </figure>
  );
}
