"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useBag } from "@/lib/bag";
import { onLanded, onOpenCheckout } from "@/lib/checkout-panel";

// The form and its validator load when the panel is first opened.
const CheckoutForm = dynamic(() => import("./checkout-form").then((m) => m.CheckoutForm), {
  loading: () => <div className="min-h-[60vh]" />,
});

/** The bag in the header, and the checkout that comes down from it like the menu does. */
export function CheckoutPanel({ mode }: { mode: "off" | "sandbox" | "live" }) {
  const count = useBag().reduce((n, l) => n + l.quantity, 0);
  const dialog = useRef<HTMLDialogElement>(null);
  const icon = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);

  function show() {
    if (dialog.current?.open) return;
    setUsed(true);
    setOpen(true);
    dialog.current?.showModal();
  }
  const close = () => dialog.current?.close();

  useEffect(() => {
    const offs = [
      onOpenCheckout(show),
      onLanded(() => {
        icon.current?.animate(
          [{ transform: "none" }, { transform: "translateY(3px) scale(1.12)", offset: 0.3 }, { transform: "none" }],
          { duration: 520, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
        );
      }),
    ];
    const panel = dialog.current;
    return () => {
      offs.forEach((off) => off());
      panel?.close(); // the page is being left, and Next may bring it back later
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        ref={icon}
        type="button"
        data-bag
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Bag, ${count} ${count === 1 ? "piece" : "pieces"}`}
        onClick={show}
        className="bag relative grid size-11 cursor-pointer place-items-center"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          aria-hidden="true"
          className="size-6"
        >
          <path d="M5 8.5h14l.8 11.5H4.2z" />
          <path className="bag-handle" d="M8.5 11V7a3.5 3.5 0 0 1 7 0v4" />
        </svg>
        {count > 0 && (
          <span className="absolute right-0 top-0.5 grid h-[1.125rem] min-w-[1.125rem] place-items-center rounded-full bg-accent px-1 text-xs leading-none text-canvas tabular-nums ring-1 ring-canvas/60">
            {count}
          </span>
        )}
      </button>
      <dialog
        ref={dialog}
        aria-label="Checkout"
        data-lenis-prevent
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === dialog.current && close()}
        className="curtain curtain-dim fixed inset-x-0 bottom-auto top-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto overscroll-contain border-b border-accent bg-canvas text-ink lg:h-auto lg:max-h-dvh"
      >
        {used && (
          <div className="relative">
            <button
              type="button"
              aria-label="Close checkout"
              onClick={close}
              className="absolute right-2.5 top-3 z-10 grid size-11 cursor-pointer place-items-center transition-colors duration-300 hover:text-accent lg:right-9 lg:top-6"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.25"
                aria-hidden="true"
                className="size-6"
              >
                <path d="m5 5 14 14M19 5 5 19" />
              </svg>
            </button>
            <CheckoutForm mode={mode} onLeave={close} />
          </div>
        )}
      </dialog>
    </>
  );
}
