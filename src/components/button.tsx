import Link from "next/link";

type Look = { light?: boolean; wide?: boolean; className?: string; children: React.ReactNode };

const look = ({ light, wide, className = "" }: Omit<Look, "children">) =>
  `btn ${light ? "btn-light" : ""} ${wide ? "w-full" : ""} ${className}`;

/** On hover the button fills from below, its colors swap and the star of the emblem appears. */
export function ButtonLink({ href, children, ...rest }: Look & { href: string }) {
  return (
    <Link href={href} className={look(rest)}>
      <span>{children}</span>
    </Link>
  );
}

export function Button({
  children,
  light,
  wide,
  className,
  ...props
}: Look & Omit<React.ComponentProps<"button">, "children" | "className">) {
  return (
    <button type="button" {...props} className={look({ light, wide, className })}>
      <span>{children}</span>
    </button>
  );
}
