import Link from "next/link";
import { nav } from "@/lib/nav";
import { BagLink } from "./bag-link";
import { Logo } from "./logo";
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
          <Logo />
        </Link>
        <div className="flex items-center gap-1 lg:gap-8">
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex gap-9 text-sm">
              {nav.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex min-h-11 items-center whitespace-nowrap">
                    <span className="link">{link.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <BagLink />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
