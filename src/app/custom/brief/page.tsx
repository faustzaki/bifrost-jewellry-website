import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import { Suspense } from "react";
import buckleRuby from "@/assets/pieces/buckle-ruby.jpg";
import cubanStar from "@/assets/pieces/cuban-star.jpg";
import diamond from "@/assets/pieces/diamond.jpg";
import emerald from "@/assets/pieces/emerald.jpg";
import glasses from "@/assets/pieces/glasses.jpg";
import grills from "@/assets/pieces/grills.jpg";
import initial from "@/assets/pieces/initial.jpg";
import nameNecklace from "@/assets/pieces/name-necklace.jpg";
import phoneCase from "@/assets/pieces/phone-case.jpg";
import ruby from "@/assets/pieces/ruby.jpg";
import sapphire from "@/assets/pieces/sapphire.jpg";
import hero from "@/assets/studio-hero.jpg";
import { ButtonLink } from "@/components/button";
import { CustomRequest } from "@/components/custom-request";
import { StarRule } from "@/components/ornament";
import { PageShell } from "@/components/page-shell";
import { type Color, colors } from "@/lib/brief";
import { canSend } from "@/lib/mail";

export const metadata: Metadata = {
  title: "Custom pieces",
  description:
    "Chains, grills, glasses, belt buckles, phone cases and other objects set with diamonds and colored stones.",
};

const container = "mx-auto max-w-[100rem] px-5 lg:px-12";
const h2 = "font-display text-5xl leading-none lg:text-[4rem]";

const gallery: { image: StaticImageData; name: string; made: string; alt: string; span: string; drift: number }[] = [
  {
    image: cubanStar,
    name: "Star on a Cuban chain",
    made: "Yellow gold, diamonds",
    alt: "Paved gold Cuban chain with an eight-point star",
    span: "lg:col-span-6",
    drift: 5,
  },
  {
    image: initial,
    name: "Initial pendant",
    made: "Yellow gold, emeralds",
    alt: "Letter A in gold, set with emeralds, on a paved chain",
    span: "lg:col-span-4 lg:col-start-9 lg:mt-48",
    drift: 6,
  },
  {
    image: grills,
    name: "Upper six",
    made: "Yellow gold, diamonds",
    alt: "Six-tooth gold grill paved with diamonds",
    span: "lg:col-span-4 lg:-mt-24",
    drift: 6,
  },
  {
    image: buckleRuby,
    name: "Buckle with a ruby star",
    made: "Platinum, rubies, cognac leather",
    alt: "Platinum belt buckle with a star of rubies on brown leather",
    span: "lg:col-span-6 lg:col-start-6 lg:mt-24",
    drift: 5,
  },
  {
    image: phoneCase,
    name: "Phone case",
    made: "Navy shell, gold, diamonds",
    alt: "Dark blue phone case with a diamond border and star",
    span: "lg:col-span-3 lg:mt-24",
    drift: 4,
  },
  {
    image: nameNecklace,
    name: "Name on a chain",
    made: "Yellow gold, diamonds",
    alt: "Paved chain with a nameplate that reads Bifrost",
    span: "lg:col-span-4 lg:col-start-5 lg:mt-48",
    drift: 6,
  },
  {
    image: glasses,
    name: "Glasses",
    made: "Yellow gold, diamonds, pale blue lenses",
    alt: "Gold glasses with diamond-set rims",
    span: "lg:col-span-3 lg:col-start-10 lg:mt-24",
    drift: 4,
  },
];

const steps = [
  ["Tell us", "Send the form below: what it is, the materials and the idea. A rough thought is enough."],
  ["Drawing and price", "You get a drawing with a fixed price. Nothing is made before you agree."],
  ["3D model", "You see the piece from every side, and can still change size, stones and lettering."],
  ["Making", "The metal is cast and finished, and the stones are set by hand."],
  ["Handover", "Insured to your door, or collected at the boutique."],
];

const metalNotes = [
  {
    name: "Yellow gold",
    text: "Warm and classic. Makes diamonds look whiter by contrast.",
    look: "linear-gradient(135deg,#f7e3b4,#d3a55c 45%,#f3d59b 62%,#a97c37)",
  },
  {
    name: "Rose gold",
    text: "Copper gives it its color. Soft on the skin, good with rubies.",
    look: "linear-gradient(135deg,#f8ddd0,#cf9079 45%,#efc3b0 62%,#a5654f)",
  },
  {
    name: "Platinum",
    text: "White all the way through, dense and hard-wearing.",
    look: "linear-gradient(135deg,#f6f5f2,#b7b5b0 45%,#e9e8e4 62%,#8f8d88)",
  },
];

const stones = [
  { name: "Diamond", text: "Natural or lab-grown", image: diamond },
  { name: "Ruby", text: "Red, very hard", image: ruby },
  { name: "Emerald", text: "Green, needs some care", image: emerald },
  { name: "Sapphire", text: "Blue, very hard", image: sapphire },
];

export default function CustomPiecesPage() {
  return (
    <PageShell overlay>
      <section className="on-dark relative h-[92svh] min-h-[34rem] overflow-hidden bg-navy text-canvas">
        <div data-parallax="5" className="absolute inset-x-0 -top-[7%] h-[114%] max-lg:top-0 max-lg:h-full">
          <Image
            src={hero}
            alt="Diamond star pendant on a gold Cuban chain against a deep blue wall"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[86%_50%] lg:object-right"
          />
        </div>
        <div className="absolute inset-0 bg-navy/30" />
        <div className="absolute inset-x-0 top-0 h-44 bg-linear-to-b from-navy/85 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-navy to-transparent lg:hidden" />
        <div className={`${container} relative flex h-full flex-col justify-end pb-10 lg:pb-14`}>
          <h1 className="font-display text-[3.25rem] leading-[0.95] sm:text-7xl lg:text-[clamp(4rem,6.2vw,5.5rem)]">
            <span className="line">
              <span>Made once,</span>
            </span>{" "}
            <span className="line">
              <span>for you</span>
            </span>
          </h1>
          <div className="settle">
            <p className="mt-5 max-w-sm text-canvas/85 lg:mt-7 lg:text-lg">
              Chains, grills, glasses, buckles, phone cases. If it can hold a stone, we can set it.
            </p>
            <ButtonLink href="#request" light className="mt-8">
              Start your request
            </ButtonLink>
          </div>
        </div>
      </section>

      <section id="gallery" aria-labelledby="gallery-title" className={`${container} py-24 lg:py-36`}>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <h2 id="gallery-title" className={h2}>
            From the studio
          </h2>
          <p className="max-w-md text-lg text-ink-muted">
            Seven pieces, seven starting points. Yours can begin with any of them.
          </p>
        </div>
        <ul className="mt-14 grid gap-y-14 sm:grid-cols-2 sm:gap-x-8 lg:mt-20 lg:grid-cols-12">
          {gallery.map((g) => (
            <li key={g.name} className={g.span}>
              <figure>
                <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-line">
                  <div data-parallax={g.drift} className="absolute inset-x-0 -top-[7.5%] h-[115%]">
                    <Image
                      src={g.image}
                      alt={g.alt}
                      fill
                      placeholder="blur"
                      sizes="(min-width: 1024px) 45vw, (min-width: 640px) 50vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-5">
                  <h3 className="font-display text-3xl leading-tight">{g.name}</h3>
                  <p className="mt-1.5 text-sm text-ink-muted">{g.made}</p>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </section>

      <section id="how" aria-labelledby="how-title" className="on-dark scroll-mt-16 bg-navy text-canvas">
        <div className={`${container} py-20 lg:py-32`}>
          <h2 id="how-title" className={h2}>
            How it is made
          </h2>
          <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-20 lg:grid-cols-5">
            {steps.map(([title, text], i) => (
              <li key={title} className="border-t border-canvas/30 pt-5">
                <span className="font-display text-4xl leading-none">{i + 1}</span>
                <h3 className="mt-4 font-medium">{title}</h3>
                <p className="mt-2 text-sm text-canvas/80">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="materials" aria-labelledby="materials-title" className={`${container} scroll-mt-16 py-24 lg:py-36`}>
        <h2 id="materials-title" className={h2}>
          Materials and colors
        </h2>
        <div className="mt-14 grid gap-16 lg:mt-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <h3 className="font-display text-3xl leading-tight">Metals</h3>
            <ul className="mt-5 border-t border-line">
              {metalNotes.map((m) => (
                <li key={m.name} className="grid grid-cols-[4rem_1fr] items-center gap-5 border-b border-line py-5">
                  <span className="size-16 rounded-full" style={{ background: m.look }} />
                  <div>
                    <h4 className="font-medium">{m.name}</h4>
                    <p className="mt-1 text-sm text-ink-muted">{m.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <h3 className="font-display text-3xl leading-tight">Stones</h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-4">
              {stones.map((s) => (
                <li key={s.name}>
                  <div className="relative aspect-square overflow-hidden rounded-full bg-line">
                    <Image
                      src={s.image}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 12vw, 45vw"
                      className="scale-125 object-cover object-[45%_42%]"
                    />
                  </div>
                  <h4 className="mt-3.5 text-center font-medium">{s.name}</h4>
                  <p className="mt-0.5 text-center text-sm text-ink-muted">{s.text}</p>
                </li>
              ))}
            </ul>
            <h3 className="mt-14 font-display text-3xl leading-tight">Colors</h3>
            <p className="mt-2 text-sm text-ink-muted">For leather, case shells, lacquer and lenses.</p>
            <ul className="mt-5 flex">
              {(Object.keys(colors) as Color[])
                .filter((c) => c !== "none")
                .map((c) => (
                  <li key={c} className="flex-1 transition-[flex-grow] duration-700 ease-quiet desk:hover:flex-[1.8]">
                    <div className="h-28 border-y border-line" style={{ backgroundColor: colors[c].hex }} />
                    <p className="mt-2.5 text-xs text-ink-muted max-sm:sr-only">{colors[c].label}</p>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="request" aria-labelledby="request-title" className="scroll-mt-16">
        <div className={`${container} pb-24 lg:pb-36`}>
          <StarRule className="mb-20 lg:mb-28" />
          <h2 id="request-title" className={h2}>
            Your request
          </h2>
          <p className="mt-6 max-w-lg text-lg text-ink-muted">
            Fill in what you know. The email writes itself while you do.
          </p>
          <div className="mt-12 lg:mt-16">
            <Suspense fallback={<div className="min-h-[50rem]" />}>
              <CustomRequest canSend={canSend()} />
            </Suspense>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
