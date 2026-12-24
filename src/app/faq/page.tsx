import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/button";
import { StarRule } from "@/components/ornament";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "How to order and questions",
  description: "Ordering step by step, and answers about payment, delivery, custom pieces and stones.",
};

const steps = [
  [
    "Choose your piece",
    "Pick the metal, the origin of the stone and the size, then add it to your bag. Not sure of the size? Leave it open.",
  ],
  [
    "Open the bag",
    "The bag at the top right opens the checkout. Fill in your details and choose delivery and payment.",
  ],
  [
    "Check and confirm",
    "On the confirmation page you see every piece, the address and the total once more. You can still change everything.",
  ],
  [
    "Pay",
    "Online payment opens the secure page of Midtrans. With a bank transfer you use the order number as reference.",
  ],
  ["Keep the order number", "It starts with BJ. The last page shows it, together with the state of your payment."],
];

const questions: { id: string; title: string; items: [string, React.ReactNode][] }[] = [
  {
    id: "payment",
    title: "Payment",
    items: [
      ["How can I pay?", "By card, virtual account, QRIS or e-wallet through Midtrans, or by bank transfer."],
      ["In which currency am I charged?", "In rupiah. The dollar amounts are there as a guide."],
      ["Do you see my card number?", "No. You enter it on the page of Midtrans, never on ours."],
      [
        "The payment did not go through. What now?",
        "Your bag and details are kept in this tab. Go back to the confirmation page and try again, or choose another method.",
      ],
    ],
  },
  {
    id: "delivery",
    title: "Delivery",
    items: [
      [
        "Which delivery options are there?",
        "Insured courier, insured express, or collecting the piece at the boutique. You can switch between them until you confirm.",
      ],
      ["Where do you deliver?", "Within Indonesia for now."],
      ["Does somebody have to be at home?", "Yes. The courier needs a signature."],
    ],
  },
  {
    id: "custom",
    title: "Custom pieces",
    items: [
      [
        "What can be made to order?",
        <>
          Chains, pendants, grills, glasses, buckles, phone cases and more. The{" "}
          <Link href="/custom/brief" className="link-on text-accent">
            custom page
          </Link>{" "}
          shows examples, materials and colors.
        </>,
      ],
      [
        "I only want a different ring.",
        <>
          Then the{" "}
          <Link href="/custom" className="link-on text-accent">
            ring designer
          </Link>{" "}
          is quicker. You see the ring in 3D and can share it with a link.
        </>,
      ],
      [
        "What does a custom piece cost?",
        "It depends on size, metal and stones. You get a price together with the drawing, before anything is made.",
      ],
    ],
  },
  {
    id: "stones",
    title: "Stones and sizes",
    items: [
      [
        "Is a lab-grown diamond a real diamond?",
        "Yes. It is the same crystal with the same hardness. Only the place where it grew is different.",
      ],
      [
        "Can I wear an emerald every day?",
        "With care. Emerald is softer than diamond, ruby and sapphire, and often has fine inclusions. Take it off for manual work.",
      ],
      [
        "How do I find my ring size?",
        <>
          Measure a ring that already fits. The{" "}
          <Link href="/guides#size" className="link-on text-accent">
            size guide
          </Link>{" "}
          has the table.
        </>,
      ],
    ],
  },
];

export default function FaqPage() {
  return (
    <PageShell>
      <div className="mx-auto max-w-[100rem] px-5 py-14 lg:px-12 lg:py-20">
        <section id="checkout" aria-labelledby="checkout-title" className="scroll-mt-28">
          <h1 id="checkout-title" className="font-display text-5xl leading-none lg:text-[5.5rem]">
            How to order
          </h1>
          <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-16 lg:grid-cols-5">
            {steps.map(([title, text], i) => (
              <li key={title} className="border-t border-accent pt-5">
                <span className="font-display text-4xl leading-none text-accent">{i + 1}</span>
                <h2 className="mt-4 font-medium">{title}</h2>
                <p className="mt-2 text-sm text-ink-muted">{text}</p>
              </li>
            ))}
          </ol>
          <ButtonLink href="/pieces" className="mt-12">
            See the jewellery
          </ButtonLink>
        </section>

        <StarRule className="my-20 lg:my-28" />

        <h2 className="font-display text-5xl leading-none lg:text-[4rem]">Questions</h2>
        <div className="mt-12 grid gap-14 lg:mt-16">
          {questions.map((group) => (
            <section key={group.id} id={group.id} className="grid scroll-mt-28 gap-4 lg:grid-cols-12 lg:gap-8">
              <h3 className="font-display text-3xl leading-tight text-accent lg:col-span-4">{group.title}</h3>
              <div className="border-t border-line lg:col-span-7 lg:col-start-6">
                {group.items.map(([q, a]) => (
                  <details key={q} className="faq group border-b border-line">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-6 py-3 transition-colors duration-300 hover:text-accent group-open:text-accent">
                      {q}
                      <span className="star size-3.5 shrink-0 text-accent" />
                    </summary>
                    <p className="max-w-prose pb-6 text-ink-muted">{a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
