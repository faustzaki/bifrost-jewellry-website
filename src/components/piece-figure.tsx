import Image, { type StaticImageData } from "next/image";
import Link from "next/link";

/** A linked picture with its name. `drift` is the desktop parallax amount in percent. */
export function PieceFigure({
  image,
  alt,
  name,
  note,
  sizes,
  href,
  drift = 0,
  dark,
  as: Heading = "h3",
}: {
  image: StaticImageData;
  alt: string;
  name: string;
  note: React.ReactNode;
  sizes: string;
  href: string;
  drift?: number;
  dark?: boolean;
  as?: "h2" | "h3";
}) {
  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-line">
        <div
          data-parallax={drift || undefined}
          className={drift ? "absolute inset-x-0 -top-[7.5%] h-[115%]" : "absolute inset-0"}
        >
          <Image
            src={image}
            alt={alt}
            fill
            sizes={sizes}
            placeholder="blur"
            className="object-cover transition-transform duration-1000 ease-quiet desk:motion-safe:group-hover:scale-[1.025]"
          />
        </div>
      </div>
      <div className="mt-5">
        <Heading className="font-display text-3xl underline decoration-transparent decoration-1 underline-offset-8 transition-colors duration-300 group-hover:decoration-current">
          {name}
        </Heading>
        <div className={`mt-1.5 text-sm ${dark ? "text-canvas/75" : "text-ink-muted"}`}>{note}</div>
      </div>
    </Link>
  );
}
