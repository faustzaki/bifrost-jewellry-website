"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { onAdded } from "@/lib/checkout-panel";
import { formatIDR } from "@/lib/money";
import { type PricedLine, describe, priceLine } from "@/lib/order";

const STAY = 4200;

/** What was just added: a slip that unrolls from under the bag, waits, and rolls back up. */
export function BagNote({ onCheckout }: { onCheckout: () => void }) {
  const [line, setLine] = useState<PricedLine>();
  const [open, setOpen] = useState(false);
  const [round, setRound] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const leaveIn = (ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(false), ms);
  };

  useEffect(() => {
    const off = onAdded((added) => {
      setLine(priceLine({ ...added, quantity: 1 }));
      setOpen(true);
      setRound((r) => r + 1);
      leaveIn(STAY);
    });
    return () => {
      off();
      clearTimeout(timer.current);
      setOpen(false);
    };
  }, []);

  return (
    <div
      data-open={open || undefined}
      onMouseEnter={() => clearTimeout(timer.current)}
      onMouseLeave={() => open && leaveIn(1400)}
      onFocus={() => clearTimeout(timer.current)}
      onBlur={() => open && leaveIn(1400)}
      className="note absolute right-5 top-full w-[min(21rem,calc(100vw-2.5rem))] border border-t-0 border-accent bg-canvas text-ink lg:right-12"
    >
      {line && (
        <div key={round} className="p-4">
          <div className="note-line grid grid-cols-[3.75rem_1fr] items-center gap-4">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-line">
              <Image src={line.piece.images[0].src} alt="" fill sizes="60px" className="object-cover" />
            </div>
            <div>
              <p className="flex items-center gap-2 text-xs text-accent">
                <span className="star size-2.5" />
                Added to your bag
              </p>
              <p className="mt-1 text-base leading-snug">{line.piece.name}</p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {[describe(line), formatIDR(line.unit.idr)].filter(Boolean).join(", ")}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onCheckout();
            }}
            className="note-line mt-3 flex min-h-11 w-full cursor-pointer items-center justify-center border-t border-line text-sm text-accent"
          >
            <span className="link">Go to checkout</span>
          </button>
        </div>
      )}
    </div>
  );
}
