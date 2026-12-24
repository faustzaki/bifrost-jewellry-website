import Link from "next/link";
import Image from "next/image";
import emblem from "@/assets/emblem.webp";
import { type Category, SAMPLE_DATA, categories } from "@/lib/catalog";

const columns = [
  {
    title: "Jewellery",
    links: (Object.keys(categories) as Category[]).map((id) => ({ href: `/pieces#${id}`, label: categories[id] })),
  },
  {
    title: "Create",
    links: [
      { href: "/custom", label: "Design a ring" },
      { href: "/custom/brief", label: "Custom pieces" },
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
    <footer className="on-dark bg-navy text-canvas">
      <div className="mx-auto max-w-[100rem] px-5 lg:px-12">
        <div className="grid gap-14 py-16 lg:grid-cols-12 lg:gap-8 lg:py-24">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-7 lg:gap-10">
              <Image src={emblem} alt="" sizes="140px" className="h-auto w-24 lg:w-[8.5rem]" />
              <div>
                <span role="img" aria-label="Bifrost Jewellery" className="wordmark w-44 lg:w-60" />
                <p className="mt-6 max-w-[15rem] text-sm text-canvas/80">
                  Fine jewellery with natural and lab-grown diamonds, and the origin of every stone stated plainly.
                </p>
              </div>
            </div>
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
          <p>
            Images and film are computer renderings, not photographs of finished pieces.
            {SAMPLE_DATA && " Prices are sample data."}
          </p>
        </div>
      </div>
    </footer>
  );
}
