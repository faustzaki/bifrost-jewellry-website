"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useBag } from "@/lib/bag";
import { openCheckout } from "@/lib/checkout-panel";
import { type Delivery, type Method, deliveries, deliveryFee, methods } from "@/lib/delivery";
import { saveDraft, useDraft } from "@/lib/draft";
import { boutique } from "@/lib/boutique";
import { add, formatIDR, formatUSD } from "@/lib/money";
import { type OrderReceipt, describe, lineId, priceLine, sum } from "@/lib/order";
import { type Customer, customerSchema } from "@/lib/order-schema";
import { Button, ButtonLink } from "./button";
import { Cards, Part } from "./cards";
import { Bridge } from "./ornament";

const steps = ["Your details", "Confirm", "Payment"];

export function ConfirmOrder({ mode }: { mode: "off" | "sandbox" | "live" }) {
  const router = useRouter();
  const draft = useDraft();
  const lines = useBag()
    .map(priceLine)
    .filter((l) => l !== undefined);
  const [failure, setFailure] = useState("");
  const [sending, setSending] = useState(false);

  // Coming back from the payment page restores this one as it was left: busy.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => e.persisted && setSending(false);
    addEventListener("pageshow", back);
    return () => removeEventListener("pageshow", back);
  }, []);

  if (!draft || !lines.length)
    return (
      <div className="px-5 py-24 text-center lg:py-32">
        <Bridge className="mx-auto w-28 text-accent" />
        <h1 className="mt-8 font-display text-4xl leading-none">Nothing to confirm yet</h1>
        <p className="mx-auto mt-4 max-w-sm text-ink-muted">
          {lines.length ? "Fill in your details first. Your bag is ready." : "Your bag is empty."}
        </p>
        {lines.length ? (
          <Button onClick={openCheckout} className="mt-7">
            Go to checkout
          </Button>
        ) : (
          <ButtonLink href="/pieces" className="mt-7">
            See the jewellery
          </ButtonLink>
        )}
      </div>
    );

  const goods = sum(lines);
  const fee = deliveryFee(draft.delivery);
  const total = add(goods, fee);

  function choose(delivery: Delivery) {
    const next = customerSchema.safeParse({ ...draft, delivery });
    // Without an address the courier needs the form again.
    if (next.success) saveDraft(next.data);
    else openCheckout();
  }

  async function confirm(customer: Customer) {
    if (sending) return;
    setFailure("");
    setSending(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map(({ slug, metal, origin, size, quantity }) => ({ slug, metal, origin, size, quantity })),
          customer,
        }),
      });
      const body = (await response.json()) as OrderReceipt & { error?: string };
      if (!response.ok) throw new Error(body.error);
      if (body.redirect) return location.assign(body.redirect); // stays busy until the payment page takes over
      setSending(false);
      router.push(`/order/complete?order=${body.order}`);
    } catch (error) {
      const known = error instanceof Error && !(error instanceof TypeError) && error.message;
      setFailure(known || "We could not reach the shop. Check your connection and try again.");
      setSending(false);
    }
  }

  const edit = (
    <button type="button" onClick={openCheckout} className="min-h-9 cursor-pointer text-sm text-accent">
      <span className="link">Change</span>
    </button>
  );
  const isTest = mode === "off" || draft.method === "transfer";

  return (
    <div className="mx-auto max-w-[66rem] px-5 pb-20 pt-10 lg:px-8 lg:pb-28 lg:pt-14">
      <ol className="flex items-center gap-3 text-sm" aria-label="Steps">
        {steps.map((s, i) => (
          <li
            key={s}
            aria-current={i === 1 ? "step" : undefined}
            className={`flex items-center gap-3 ${i === 1 ? "text-accent" : "text-ink-muted"}`}
          >
            {i > 0 && <span className="h-px w-6 bg-ink-muted/40 sm:w-12" />}
            {i === 1 && <span className="star size-3" />}
            {s}
          </li>
        ))}
      </ol>
      <h1 className="mt-6 font-display text-5xl leading-none">Confirm your order</h1>
      {mode !== "live" && (
        <p className="mt-3 text-sm text-ink-muted">
          Test mode: {mode === "off" ? "nothing is charged or sent." : "no real money is taken."}
        </p>
      )}

      <div className="mt-9 grid gap-10 lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:gap-12">
        <div className="grid content-start gap-10">
          <Part title="Your pieces" aside={edit}>
            <ul>
              {lines.map((l) => (
                <li
                  key={lineId(l)}
                  className="grid grid-cols-[5.5rem_1fr] gap-5 border-b border-line py-5 first:pt-1 sm:grid-cols-[7rem_1fr]"
                >
                  <div className="relative aspect-[4/5] self-start overflow-hidden rounded-sm bg-line">
                    <Image
                      src={l.piece.images[0].src}
                      alt={l.piece.images[0].alt}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <Link href={`/pieces/${l.slug}`} className="font-display text-2xl leading-tight">
                        <span className="link">{l.piece.name}</span>
                      </Link>
                      <p className="tabular-nums">{formatIDR(l.total.idr)}</p>
                    </div>
                    <p className="mt-1 text-sm">
                      {describe(l)}
                      <span className="text-ink-muted">
                        {" "}
                        ({l.quantity} × {formatIDR(l.unit.idr)})
                      </span>
                    </p>
                    <dl className="mt-3 grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-0.5 text-sm">
                      {l.piece.details.slice(0, 4).map(([term, value]) => (
                        <div key={term} className="contents">
                          <dt className="text-ink-muted">{term}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </li>
              ))}
            </ul>
          </Part>

          <Part title="Delivery" aside={edit}>
            <Cards
              legend="Delivery option"
              value={draft.delivery}
              options={{
                standard: { ...deliveries.standard, aside: "Included" },
                express: { ...deliveries.express, aside: formatIDR(deliveryFee("express").idr) },
                boutique: { ...deliveries.boutique, aside: "Included" },
              }}
              onChange={choose}
              className="sm:grid-cols-3"
            />
            <dl className="grid gap-5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-ink-muted">For</dt>
                <dd className="mt-1 break-words">
                  {draft.name}
                  <br />
                  {draft.email}
                  <br />
                  {draft.phone}
                </dd>
              </div>
              <div>
                <dt className="text-ink-muted">{draft.delivery === "boutique" ? "Collect at" : "Send to"}</dt>
                <dd className="mt-1 break-words">
                  {draft.delivery === "boutique" ? (
                    <>
                      {boutique.street}
                      <br />
                      {boutique.city}
                    </>
                  ) : (
                    <>
                      {draft.address}
                      <br />
                      {draft.city} {draft.postal}
                      <br />
                      {draft.province}
                    </>
                  )}
                </dd>
              </div>
            </dl>
          </Part>

          <Part title="Payment method">
            <Cards
              legend="Payment method"
              value={draft.method}
              options={methods}
              onChange={(method: Method) => saveDraft({ ...draft, method })}
            />
          </Part>
        </div>

        <aside
          aria-label="Total"
          className="self-start lg:sticky lg:top-[calc(var(--bar)+1.5rem)] lg:transition-[top] lg:duration-500"
        >
          <div className="mount px-6 pb-7 pt-7">
            <dl className="grid grid-cols-[auto_1fr] items-baseline gap-y-2 text-sm tabular-nums">
              <dt className="text-ink-muted">Pieces</dt>
              <dd className="text-right">{formatIDR(goods.idr)}</dd>
              <dt className="text-ink-muted">Delivery</dt>
              <dd className="text-right">{fee.idr ? formatIDR(fee.idr) : "Included"}</dd>
              <dt className="mt-3 text-base">Total</dt>
              <dd className="mt-3 text-right text-xl">{formatIDR(total.idr)}</dd>
              <dt className="sr-only">In dollars</dt>
              <dd className="col-span-2 text-right text-ink-muted">about {formatUSD(total.usd)}</dd>
            </dl>
            <Button wide disabled={sending} onClick={() => confirm(draft)} className="mt-6">
              {sending ? "One moment" : isTest ? "Confirm test order" : "Confirm and pay"}
            </Button>
            <p role="alert" className="mt-3 text-sm text-error empty:hidden">
              {failure}
            </p>
          </div>
          <div className="mt-6 px-6 text-sm text-ink-muted">
            <p>
              {isTest
                ? "In test mode the payment is skipped, and you go straight to the last page."
                : "Next you go to the secure page of Midtrans, where you choose how to pay."}
            </p>
            <Link href="/faq#checkout" className="link-on mt-3 inline-block text-accent">
              How ordering works
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
