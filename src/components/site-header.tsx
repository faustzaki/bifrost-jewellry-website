import Link from "next/link";
import { nav } from "@/lib/nav";
import { paymentMode } from "@/lib/payments/midtrans";
import { CheckoutPanel } from "./checkout-panel";
import { HeaderBar } from "./header-bar";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";

export function SiteHeader({ overlay }: { overlay: boolean }) {
  return (
    <>
      <HeaderBar overlay={overlay}>
        <div className="mx-auto flex h-17 max-w-[100rem] items-center justify-between gap-6 px-5 lg:h-22 lg:px-12">
          <Link
            href="/"
            aria-label="Bifrost Jewellery, home"
            className="inline-flex min-h-11 items-center transition-colors duration-500 group-data-solid/bar:text-accent"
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
            <CheckoutPanel mode={paymentMode()} />
            <MobileMenu />
          </div>
        </div>
      </HeaderBar>
      {!overlay && <div className="h-17 lg:h-22" />}
    </>
  );
}
