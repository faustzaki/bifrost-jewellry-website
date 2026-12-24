import { ScrollMotion } from "./scroll-motion";
import { ScrollStart } from "./scroll-start";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Header, content and footer. `overlay` lays the header over a dark hero. */
export function PageShell({ overlay = false, children }: { overlay?: boolean; children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-5 focus:top-5 focus:z-40 focus:bg-surface focus:px-4 focus:py-3 focus:text-ink"
      >
        Skip to content
      </a>
      <SiteHeader overlay={overlay} />
      <main id="main">{children}</main>
      <SiteFooter />
      <ScrollMotion />
      <ScrollStart />
    </>
  );
}
