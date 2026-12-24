import Link from "next/link";
import { pieces } from "@/lib/catalog";

const columns = [
  {
    title: "Pieces",
    links: [
      ...pieces.map((p) => ({ href: `/pieces/${p.slug}`, label: p.name })),
      { href: "/pieces", label: "View all" },
    ],
  },
  {
    title: "Create",
    links: [
      { href: "/custom", label: "Design a ring" },
      { href: "/#diamond", label: "The four Cs" },
      { href: "/#origin", label: "Natural or lab-grown" },
    ],
  },
  {
    title: "Guides",
    links: [
      { href: "/guides#size", label: "Ring sizes" },
      { href: "/guides#care", label: "Jewellery care" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="on-dark bg-night text-canvas">
      <div className="mx-auto max-w-[100rem] px-5 lg:px-12">
        <div className="grid gap-14 py-16 lg:grid-cols-12 lg:gap-8 lg:py-24">
          <div className="lg:col-span-5">
            <p className="font-display text-5xl leading-none lg:text-[4rem]">Bifrost Jewellery</p>
            <p className="mt-6 max-w-xs text-canvas/80">
              Fine jewellery with natural and lab-grown diamonds, and the origin of every stone stated plainly.
            </p>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:col-span-7">
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="font-display text-2xl">{column.title}</h2>
                <ul className="mt-3">
                  {column.links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className="inline-flex min-h-11 items-center text-sm text-canvas/80 transition-colors duration-300 hover:text-canvas lg:min-h-9"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="grid gap-3 border-t border-canvas/20 py-8 text-sm lg:grid-cols-12 lg:gap-8">
          <h2 className="font-medium lg:col-span-5">Boutique</h2>
          <p className="text-canvas/80 lg:col-span-7">
            <Link
              href="/#boutique"
              className="underline decoration-canvas/40 underline-offset-4 transition-colors duration-300 hover:decoration-canvas"
            >
              Visits open soon
            </Link>
            . The address, hours and contact details will be listed here.
          </p>
        </div>

        <div className="flex flex-col gap-2 border-t border-canvas/20 py-8 text-sm text-canvas/70 lg:flex-row lg:justify-between lg:gap-8">
          <p>© 2026 Bifrost Jewellery</p>
          <p>Images and film are computer renderings, not photographs of finished pieces.</p>
        </div>
      </div>
    </footer>
  );
}
