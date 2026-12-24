import { LineArt, type LineArtShape } from "@/components/line-art";

const collections: { name: string; note: string; shape: LineArtShape }[] = [
  { name: "Solitaires", note: "A single stone, held simply.", shape: "solitaire" },
  { name: "Bands", note: "Made to be worn every day.", shape: "band" },
  { name: "Pendants", note: "Light, close to the skin.", shape: "pendant" },
];

const fourCs = [
  ["Cut", "How the facets return light."],
  ["Color", "How close the stone is to colorless."],
  ["Clarity", "What can be seen within it."],
  ["Carat", "Its weight, not its width."],
];

const container = "mx-auto max-w-7xl px-5 lg:px-12";
const section = `${container} py-24 lg:py-32`;
const heading = "font-display text-3xl leading-tight sm:text-5xl";

export default function Home() {
  return (
    <>
      <section className={`${container} grid items-center gap-12 py-16 lg:grid-cols-12 lg:py-24`}>
        <div className="rise lg:col-span-6">
          <h1 className="font-display text-5xl leading-none sm:text-6xl lg:text-[5.5rem]">
            Diamonds, chosen quietly.
          </h1>
          <p className="mt-8 max-w-md text-lg text-ink-muted">
            Fine jewellery set with natural and lab-grown diamonds, with the
            origin of every stone stated plainly.
          </p>
          <a
            href="#collections"
            className="mt-10 inline-flex min-h-12 items-center rounded-full bg-ink px-8 text-sm text-canvas transition-opacity duration-300 hover:opacity-85"
          >
            View collections
          </a>
        </div>
        <div className="rise flex aspect-square items-center justify-center rounded-sm border border-line bg-surface lg:col-span-5 lg:col-start-8">
          <LineArt shape="solitaire" className="w-3/4 text-gold" />
        </div>
      </section>

      <section id="collections" className="border-t border-line">
        <div className={section}>
          <h2 className={heading}>Collections</h2>
          <p className="mt-4 text-ink-muted">The first pieces are being prepared.</p>
          <ul className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {collections.map((item) => (
              <li key={item.name}>
                <div className="flex aspect-[4/5] items-center justify-center rounded-sm border border-line bg-surface">
                  <LineArt shape={item.shape} className="w-2/3 text-ink-muted" />
                </div>
                <h3 className="mt-5 font-display text-2xl">{item.name}</h3>
                <p className="text-sm text-ink-muted">{item.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="diamonds" className="border-t border-line bg-surface">
        <div className={`${section} grid gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <h2 className={heading}>Know the stone</h2>
            <p className="mt-6 max-w-md text-ink-muted">
              Natural or lab-grown, a diamond is described by the same four
              measures. We show all of them, together with where it came from.
            </p>
          </div>
          <dl className="lg:col-span-6 lg:col-start-7">
            {fourCs.map(([term, meaning]) => (
              <div key={term} className="grid grid-cols-[7rem_1fr] items-baseline gap-4 border-t border-line py-6">
                <dt className="font-display text-2xl text-gold">{term}</dt>
                <dd className="text-ink-muted">{meaning}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="boutique" className="border-t border-line">
        <div className={`${section} text-center`}>
          <h2 className={heading}>Visit the boutique</h2>
          <p className="mx-auto mt-6 max-w-md text-ink-muted">
            See the pieces in person, at your own pace. Online appointment
            booking is not open yet.
          </p>
        </div>
      </section>
    </>
  );
}
