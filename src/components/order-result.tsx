"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { bag } from "@/lib/bag";
import { saveDraft } from "@/lib/draft";
import { ORDER_NUMBER, type OrderStatus } from "@/lib/order";
import { Button, ButtonLink } from "./button";
import { Bridge } from "./ornament";

const messages: Record<OrderStatus | "checking" | "invalid", { title: string; text: string }> = {
  checking: { title: "Checking your payment", text: "This takes a few seconds." },
  test: {
    title: "Test order complete",
    text: "This is where a real order would be confirmed. Nothing was charged, nothing was stored and nobody was notified.",
  },
  paid: { title: "Thank you", text: "Your payment has been received. Keep the order number below." },
  pending: {
    title: "Waiting for your payment",
    text: "Finish the payment with the instructions from Midtrans. Then check again here.",
  },
  failed: { title: "The payment did not go through", text: "You have not been charged. Your bag is still here." },
  unknown: {
    title: "We cannot see the payment yet",
    text: "If you have just paid, wait a moment and check again. Do not pay a second time.",
  },
  invalid: { title: "No order found", text: "This link does not hold a valid order number." },
};

export function OrderResult() {
  const order = useSearchParams().get("order") ?? "";
  const valid = ORDER_NUMBER.test(order);
  const [status, setStatus] = useState<OrderStatus | "checking">("checking");

  const check = useCallback(async () => {
    let next: OrderStatus = "unknown";
    try {
      const response = await fetch(`/api/checkout/status?order=${order}`, { cache: "no-store" });
      if (response.ok) next = ((await response.json()) as { status: OrderStatus }).status;
    } catch {}
    if (next === "paid" || next === "pending" || next === "test") {
      bag.clear();
      saveDraft(null);
    }
    setStatus(next);
  }, [order]);

  useEffect(() => {
    if (!valid) return;
    const start = setTimeout(check);
    return () => clearTimeout(start);
  }, [valid, check]);

  const { title, text } = messages[valid ? status : "invalid"];
  return (
    <div className="mx-auto max-w-2xl px-5 py-24 text-center lg:py-36">
      <Bridge className="mx-auto w-36 text-accent" />
      <div role="status">
        <h1 className="mt-10 font-display text-5xl leading-none lg:text-[4rem]">{title}</h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-ink-muted">{text}</p>
      </div>
      {valid && (
        <p className="mount mx-auto mt-10 w-fit px-10 py-6">
          <span className="block text-sm text-ink-muted">Order number</span>
          <span className="mt-1 block text-lg tabular-nums slashed-zero">{order}</span>
        </p>
      )}
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        {valid && (status === "pending" || status === "unknown") && (
          <Button
            onClick={() => {
              setStatus("checking");
              check();
            }}
          >
            Check again
          </Button>
        )}
        {status === "failed" ? (
          <ButtonLink href="/checkout">Back to checkout</ButtonLink>
        ) : status !== "checking" || !valid ? (
          <ButtonLink href="/pieces">See the jewellery</ButtonLink>
        ) : null}
      </div>
    </div>
  );
}
