import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Guides",
  description: "How to find a ring size, and how to look after fine jewellery.",
};

// US sizes: inner diameter = 11.63 mm + 0.8128 mm per size.
const sizes = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9].map((us) => {
  const diameter = 11.63 + 0.8128 * us;
  return { us, diameter: diameter.toFixed(1), around: (diameter * Math.PI).toFixed(1) };
});

const care = [
  [
    "Cleaning",
    "Soak in lukewarm water with a little mild dish soap, brush gently behind the stone with a soft toothbrush, rinse and dry with a lint-free cloth.",
  ],
  [
    "Wearing",
    "Put jewellery on last, after perfume and cream. Take it off for sport, swimming and housework. Chlorine can damage gold alloys.",
  ],
  ["Storing", "Keep each piece in its own pouch or compartment. Diamonds scratch gold, platinum and other diamonds."],
  [
    "Checking",
    "Have the claws looked at once a year. If a stone moves or catches on fabric, stop wearing the piece until it is repaired.",
  ],
];

export default function GuidesPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-[100rem] px-5 py-14 lg:px-12 lg:py-20">
        <h1 className="font-display text-5xl leading-none lg:text-[5.5rem]">Guides</h1>

        <section
          id="size"
          className="mt-16 grid scroll-mt-28 gap-10 border-t border-line pt-12 lg:mt-24 lg:grid-cols-12 lg:gap-8"
        >
          <div className="lg:col-span-5">
            <h2 className="font-display text-5xl leading-none">Ring sizes</h2>
            <p className="mt-6 max-w-md text-ink-muted">
              Measure the inside of a ring that already fits, straight across the middle, and find the closest diameter.
              Or wrap a strip of paper around the finger, mark where it meets, and use the length.
            </p>
            <p className="mt-4 max-w-md text-ink-muted">
              Fingers are smallest in the morning and when cold, so measure in the evening. Between two sizes, take the
              larger one.
            </p>
          </div>
          <table className="w-full text-left tabular-nums lg:col-span-6 lg:col-start-7">
            <caption className="sr-only">US ring sizes with inner diameter and circumference in millimetres</caption>
            <thead>
              <tr className="border-b border-ink text-sm">
                <th scope="col" className="py-3 pr-4 font-medium">
                  US size
                </th>
                <th scope="col" className="py-3 pr-4 font-medium">
                  Diameter (mm)
                </th>
                <th scope="col" className="py-3 font-medium">
                  Around (mm)
                </th>
              </tr>
            </thead>
            <tbody>
              {sizes.map((s) => (
                <tr key={s.us} className="border-b border-line">
                  <th scope="row" className="py-3 pr-4 font-normal">
                    {s.us}
                  </th>
                  <td className="py-3 pr-4">{s.diameter}</td>
                  <td className="py-3">{s.around}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section
          id="care"
          className="mt-24 grid scroll-mt-28 gap-10 border-t border-line pt-12 lg:mt-32 lg:grid-cols-12 lg:gap-8"
        >
          <h2 className="font-display text-5xl leading-none lg:col-span-5">Jewellery care</h2>
          <dl className="lg:col-span-6 lg:col-start-7">
            {care.map(([term, text]) => (
              <div key={term} className="border-b border-line py-6 first:pt-0">
                <dt className="font-display text-2xl">{term}</dt>
                <dd className="mt-2 max-w-prose text-ink-muted">{text}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </PageShell>
  );
}
