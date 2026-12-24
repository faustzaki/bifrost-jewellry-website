const links = [
  { href: "#diamond", label: "The diamond" },
  { href: "#collections", label: "Collections" },
  { href: "#boutique", label: "Boutique" },
];

export function SiteHeader() {
  return (
    <header className="on-dark absolute inset-x-0 top-0 z-20 text-canvas">
      <div className="mx-auto flex max-w-[100rem] items-center justify-between gap-4 px-5 py-4 lg:px-12 lg:py-7">
        <a href="#main" className="inline-flex min-h-11 items-center font-display text-2xl lg:text-3xl">
          Bifrost
        </a>
        <nav aria-label="Main">
          <ul className="flex gap-4 text-sm sm:gap-10">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="inline-flex min-h-11 items-center whitespace-nowrap underline decoration-transparent decoration-1 underline-offset-8 transition-colors duration-300 hover:decoration-canvas"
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
