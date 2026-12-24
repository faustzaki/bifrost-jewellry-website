"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/lib/nav";
import { Logo } from "./logo";
import { StarRule } from "./ornament";

const small = [
  { href: "/faq", label: "How to order" },
  { href: "/guides#size", label: "Ring sizes" },
  { href: "/guides#care", label: "Jewellery care" },
];
const delay = (i: number) => ({ "--i": i }) as React.CSSProperties;

/** Full-screen menu that comes down like a curtain. A native dialog keeps focus inside, closes on Escape and returns focus. */
export function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    document.documentElement.style.overflow = "hidden";
    // Turning the phone or widening the window past the breakpoint must not leave it open.
    const wide = matchMedia("(min-width: 64rem)");
    const close = () => wide.matches && dialog.current?.close();
    wide.addEventListener("change", close);
    return () => {
      document.documentElement.style.overflow = "";
      wide.removeEventListener("change", close);
    };
  }, [open]);

  function show() {
    dialog.current?.showModal();
    setOpen(true);
  }
  const close = () => dialog.current?.close();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={show}
        className="-mr-2.5 grid size-11 cursor-pointer place-items-center"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.25"
          aria-hidden="true"
          className="size-6"
        >
          <path d="M3 8.5h18M3 15.5h18" />
        </svg>
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        className="curtain on-dark fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-navy text-canvas"
      >
        <div className="flex min-h-full flex-col px-5 pb-8 pt-3">
          <div className="flex items-center justify-between">
            <Link
              href="/"
              onClick={close}
              className="inline-flex min-h-11 items-center"
              aria-label="Bifrost Jewellery, home"
            >
              <Logo still />
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="-mr-2.5 grid size-11 cursor-pointer place-items-center"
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
          </div>
          <nav aria-label="Menu" className="my-auto py-8">
            <ul>
              {nav.map((link, i) => (
                <li key={link.href} className="menu-line" style={delay(i)}>
                  <Link
                    href={link.href}
                    onClick={close}
                    className="row-link py-2.5 font-display text-[2.75rem] leading-none"
                  >
                    <span className="star" />
                    <span>{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="menu-line" style={delay(nav.length)}>
            <StarRule />
            <div className="mt-6 flex items-end justify-between">
              <ul className="text-sm">
                {small.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} onClick={close} className="inline-flex min-h-11 items-center">
                      <span className="link">{link.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <span className="emblem emblem-large h-28" />
            </div>
          </div>
        </div>
      </dialog>
    </div>
  );
}
