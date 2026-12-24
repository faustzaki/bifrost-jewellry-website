import Link from "next/link";
import { nav } from "@/lib/nav";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader({ overlay }: { overlay: boolean }) {
  return (
    <header
      className={overlay ? "on-dark absolute inset-x-0 top-0 z-20 text-canvas" : "relative z-20 border-b border-line"}
    >
      <div
        className={`mx-auto flex max-w-[100rem] items-center justify-between gap-6 px-5 py-3 lg:px-12 ${overlay ? "lg:py-7" : "lg:py-5"}`}
      >
        <Link
          href="/"
          aria-label="Bifrost Jewellery, home"
          className={`inline-flex min-h-11 items-center ${overlay ? "" : "text-accent"}`}
        >
          <span className="wordmark w-36 lg:w-48" />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-10 text-sm">
            {nav.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center whitespace-nowrap underline decoration-transparent decoration-1 underline-offset-8 transition-colors duration-300 hover:decoration-current"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <MobileMenu />
      </div>
    </header>
  );
}
