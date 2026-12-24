const links = [
  { href: "#collections", label: "Collections" },
  { href: "#diamonds", label: "Diamonds" },
  { href: "#boutique", label: "Boutique" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-line">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-5 py-4 sm:flex-row sm:justify-between lg:px-12">
        <a href="#main" className="font-display text-2xl tracking-wide">
          Bifrost
        </a>
        <nav aria-label="Main">
          <ul className="flex gap-6 text-sm sm:gap-10">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-flex min-h-11 items-center text-ink-muted transition-colors duration-300 hover:text-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
