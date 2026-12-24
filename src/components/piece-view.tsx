"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { type Origin, type Piece, origins } from "@/lib/catalog";
import { bag } from "@/lib/bag";
import { flyToBag, openCheckout } from "@/lib/checkout-panel";
import { add, formatIDR, formatUSD } from "@/lib/money";
import { defaultRing, metals, type Metal } from "@/lib/ring/config";
import type { Pose } from "@/lib/ring/scene";
import { Button } from "./button";
import { Choices, SizeSelect } from "./fields";
import { RingCanvas, type RingHandle } from "./ring-canvas";
import { MetalPicker, TurnButton } from "./ring-controls";

const pose = (): Pose => ({ turn: 34, lift: 22, distance: 6.9, height: 0.46, offset: 0, tint: 0 });

export function PieceView({ piece }: { piece: Piece }) {
  const ring = useRef<RingHandle>(null);
  const picture = useRef<HTMLDivElement>(null);
  const [metal, setMetal] = useState<Metal>(piece.metals[0] ?? "yellow");
  const [origin, setOrigin] = useState<Origin>("natural");
  const [size, setSize] = useState("");
  const [added, setAdded] = useState<"" | "yes" | "full">("");

  function addToBag() {
    const ok = bag.add({
      slug: piece.slug,
      metal: piece.metals.length ? metal : undefined,
      origin: piece.prices.length > 1 ? origin : undefined,
      size: size || undefined,
    });
    setAdded(ok ? "yes" : "full");
    if (ok && picture.current) flyToBag(picture.current);
  }

  const base = (piece.prices.find((p) => p.origin === origin) ?? piece.prices[0]).price;
  const price = metal === "platinum" && piece.platinumExtra ? add(base, piece.platinumExtra) : base;
  const isRing = piece.category === "rings";
  const start = { ...piece.model, metal, origin, ...(isRing && size && { size }) };
  const custom = piece.model
    ? `/custom?${new URLSearchParams(Object.entries(start).map(([k, v]) => [k, String(v)]))}`
    : `/custom/brief?item=${piece.brief ?? { necklaces: "necklace", bracelets: "bracelet", earrings: "earrings", piercings: "earrings" }[piece.category as string] ?? "other"}`;
  const cta = piece.category === "stones" ? "Set it in a ring" : "Make it your own";
  const photo = (i: number, eager = false) => (
    <div key={i} className="relative aspect-[4/5] overflow-hidden rounded-sm bg-line">
      <Image
        src={piece.images[i].src}
        alt={piece.images[i].alt}
        fill
        priority={eager}
        placeholder="blur"
        sizes="(min-width: 1024px) 56vw, 100vw"
        className="object-cover"
      />
    </div>
  );

  return (
    <div className="grid gap-10 pb-20 lg:grid-cols-12 lg:gap-8 lg:pb-32">
      <div ref={picture} className="lg:col-span-7">
        {photo(0, true)}
      </div>

      <div className="lg:col-span-4 lg:col-start-9 lg:row-span-2">
        <div className="lg:sticky lg:top-[calc(var(--bar)+2rem)] lg:transition-[top] lg:duration-500">
          <h1 className="font-display text-5xl leading-none">{piece.name}</h1>
          <div aria-live="polite" className="mt-5 flex flex-wrap items-baseline gap-x-4 tabular-nums">
            <p className="text-2xl">{formatIDR(price.idr)}</p>
            <p className="text-ink-muted">about {formatUSD(price.usd)}</p>
          </div>
          <p className="mt-6 text-ink-muted">{piece.description}</p>

          <div className="mt-8 grid gap-7">
            {piece.metals.length > 0 && (
              <fieldset>
                <legend className="text-sm font-medium">
                  Metal: <span className="font-normal text-ink-muted">{metals[metal].label}</span>
                </legend>
                <div className="-ml-2.5 mt-1 flex">
                  <MetalPicker value={metal} onChange={setMetal} options={piece.metals} />
                </div>
              </fieldset>
            )}
            {piece.prices.length > 1 && (
              <Choices legend="Stone origin" name="origin" value={origin} options={origins} onChange={setOrigin} />
            )}
            {piece.size && <SizeSelect {...piece.size} value={size} onChange={setSize} />}
          </div>

          <div className="mt-9 grid gap-3">
            <Button wide onClick={addToBag}>
              {added ? "Add another" : "Add to bag"}
            </Button>
            <Link href={custom} className="inline-flex min-h-11 items-center justify-self-center text-accent">
              <span className="link">{cta}</span>
            </Link>
          </div>
          <p role="status" className="text-sm">
            {added === "yes" && (
              <>
                Added to your bag.{" "}
                <button type="button" onClick={openCheckout} className="link-on cursor-pointer text-accent">
                  Go to checkout
                </button>
              </>
            )}
            {added === "full" && "Your bag is full. Check out first, or remove a piece."}
          </p>
          <p className="mt-4 text-sm text-ink-muted">Made to order for you.</p>

          <h2 className="mt-10 font-display text-2xl">Details</h2>
          <dl className="mt-3 text-sm">
            {piece.details.map(([term, value]) => (
              <div key={term} className="grid grid-cols-[7rem_1fr] gap-4 border-t border-line py-3">
                <dt className="text-ink-muted">{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            <div className="grid grid-cols-[7rem_1fr] gap-4 border-y border-line py-3">
              <dt className="text-ink-muted">Care</dt>
              <dd>
                <Link href="/guides#care" className="link-on">
                  How to clean and store it
                </Link>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="grid content-start gap-8 lg:col-span-7">
        {piece.model && isRing && (
          <div className="relative aspect-[4/5] rounded-sm border border-line max-lg:-order-1">
            <RingCanvas
              ref={ring}
              config={{ ...defaultRing, ...piece.model, metal }}
              pose={pose}
              label={`${piece.name} in ${metals[metal].label.toLowerCase()}, shown in 3D`}
            />
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center">
              <TurnButton ring={ring} by={-45} />
              <p className="text-sm text-ink-muted">Drag to turn</p>
              <TurnButton ring={ring} by={45} />
            </div>
          </div>
        )}
        {piece.images.slice(1).map((_, i) => photo(i + 1))}
      </div>
    </div>
  );
}
