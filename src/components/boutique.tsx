import Image from "next/image";
import picture from "@/assets/boutique.jpg";
import { boutique } from "@/lib/boutique";
import { ButtonLink } from "./button";
import { Bridge } from "./ornament";

const query = encodeURIComponent(`${boutique.street}, ${boutique.city}`);

export function Boutique() {
  return (
    <section id="boutique" aria-labelledby="boutique-title">
      <div className="relative overflow-hidden bg-line lg:h-[86vh]">
        <div
          data-parallax="5"
          className="relative aspect-[5/4] lg:absolute lg:inset-x-0 lg:-top-[7%] lg:aspect-auto lg:h-[114%]"
        >
          <Image
            src={picture}
            alt="Ring displayed on a plinth inside an arched plaster niche"
            fill
            sizes="100vw"
            placeholder="blur"
            className="object-cover max-lg:object-[18%_50%]"
          />
        </div>
        <div className="relative mx-auto flex h-full max-w-[100rem] items-center px-5 py-16 lg:justify-end lg:px-12 lg:py-0">
          <div className="max-w-md lg:w-[34vw]">
            <Bridge className="mb-8 w-28 text-accent lg:w-36" />
            <h2 id="boutique-title" className="font-display text-5xl leading-none lg:text-[4rem]">
              Visit the boutique
            </h2>
            <p className="mt-6 text-lg">
              See the pieces in person, at your own pace. Try a size, compare two stones side by side, or bring an idea
              of your own.
            </p>
            <ButtonLink href="/custom/brief" className="mt-8">
              Prepare your visit
            </ButtonLink>
          </div>
        </div>
      </div>

      <div className="grid border-t border-line lg:grid-cols-2">
        <div className="px-5 py-16 lg:py-24 lg:pl-12 lg:pr-16 min-[100rem]:pl-[calc((100vw-100rem)/2+3rem)]">
          <h3 className="font-display text-4xl leading-none">{boutique.area}</h3>
          <div className="mt-9 grid gap-9 text-sm sm:grid-cols-2">
            <div>
              <h4 className="flex items-center gap-2.5 font-medium">
                <span className="star size-3 text-accent" />
                Address
              </h4>
              <address className="mt-3 not-italic leading-relaxed text-ink-muted">
                {boutique.street}
                <br />
                {boutique.city}
              </address>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${query}`}
                target="_blank"
                rel="noreferrer"
                className="link-on mt-4 inline-block"
              >
                Get directions<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
            <div>
              <h4 className="flex items-center gap-2.5 font-medium">
                <span className="star size-3 text-accent" />
                Hours
              </h4>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-6 leading-relaxed text-ink-muted tabular-nums">
                {boutique.hours.map(([days, time]) => (
                  <div key={days} className="contents">
                    <dt>{days}</dt>
                    <dd>{time}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <p className="mt-9 max-w-sm border-t border-line pt-6 text-sm text-ink-muted">{boutique.note}</p>
        </div>
        <div className="relative min-h-80 overflow-hidden bg-line text-accent lg:min-h-[30rem]">
          <span className="star absolute left-1/2 top-1/2 size-8 -translate-1/2" />
          <iframe
            title={`Map of the boutique, ${boutique.street}`}
            src={`https://www.google.com/maps?q=${query}&z=15&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="map absolute inset-0 size-full"
          />
        </div>
      </div>
    </section>
  );
}
