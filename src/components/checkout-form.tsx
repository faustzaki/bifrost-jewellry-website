"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { bag, useBag } from "@/lib/bag";
import { formatIDR, formatUSD } from "@/lib/money";
import { MAX_QUANTITY, type OrderReceipt, describe, lineId, priceLine, provinces, sum } from "@/lib/order";
import { customerSchema } from "@/lib/order-schema";
import { Button, ButtonLink } from "./button";
import { Dropdown } from "./dropdown";
import { TextField } from "./fields";
import { Bridge } from "./ornament";

const blank = { name: "", email: "", phone: "", address: "", city: "", province: "", postal: "", note: "" };
type Field = keyof typeof blank;
const order: Field[] = ["name", "email", "phone", "address", "city", "province", "postal", "note"];

const deliveries = {
  courier: {
    label: "Insured courier",
    text: "To an address in Indonesia, signed for on arrival. Included in the price.",
  },
  boutique: { label: "Collect at the boutique", text: "We arrange a time with you when the piece is ready." },
};
const methods = {
  online: { label: "Pay online", text: "Card, virtual account, QRIS or e-wallet, on the secure page of Midtrans." },
  transfer: { label: "Bank transfer", text: "Transfer by hand. We confirm once the amount has arrived." },
};

export function CheckoutForm({ mode }: { mode: "off" | "sandbox" | "live" }) {
  const router = useRouter();
  const lines = useBag()
    .map(priceLine)
    .filter((l) => l !== undefined);
  const total = sum(lines);
  const [values, setValues] = useState(blank);
  const [delivery, setDelivery] = useState<keyof typeof deliveries>("courier");
  const [method, setMethod] = useState<keyof typeof methods>("online");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [failure, setFailure] = useState("");
  const [sending, setSending] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // Coming back from the payment page restores this one as it was left: busy.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => e.persisted && setSending(false);
    addEventListener("pageshow", back);
    return () => removeEventListener("pageshow", back);
  }, []);

  const field = (name: Exclude<Field, "province">) => ({
    id: name,
    value: values[name],
    error: errors[name],
    onChange: (value: string) => {
      setValues((v) => ({ ...v, [name]: value }));
      setErrors((e) => ({ ...e, [name]: undefined }));
    },
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (sending) return;
    setFailure("");
    const customer = customerSchema.safeParse({ ...values, note: values.note || undefined, delivery, method });
    if (!customer.success) {
      const found: typeof errors = {};
      for (const issue of customer.error.issues) found[issue.path[0] as Field] ??= issue.message;
      setErrors(found);
      const first = order.find((f) => found[f]);
      if (first) form.current?.querySelector<HTMLElement>(`[data-field=${first}]`)?.focus();
      return;
    }
    setSending(true);
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lines: lines.map(({ slug, metal, origin, size, quantity }) => ({ slug, metal, origin, size, quantity })),
          customer: customer.data,
        }),
      });
      const body = (await response.json()) as OrderReceipt & { error?: string };
      if (!response.ok) throw new Error(body.error);
      if (body.redirect) {
        location.assign(body.redirect);
        return; // stays busy until the payment page takes over
      }
      setSending(false); // this page stays alive in the background
      router.push(`/order/complete?order=${body.order}`);
    } catch (error) {
      const known = error instanceof Error && !(error instanceof TypeError) && error.message;
      setFailure(known || "We could not reach the shop. Check your connection and try again.");
      setSending(false);
    }
  }

  if (!lines.length)
    return (
      <div className="mx-auto max-w-[100rem] px-5 py-24 text-center lg:px-12 lg:py-40">
        <Bridge className="mx-auto w-32 text-accent" />
        <h1 className="mt-10 font-display text-5xl leading-none">Your bag is empty</h1>
        <p className="mx-auto mt-5 max-w-sm text-ink-muted">Pieces you add will wait here until you are ready.</p>
        <ButtonLink href="/pieces" className="mt-9">
          See the jewellery
        </ButtonLink>
      </div>
    );

  return (
    <div className="mx-auto max-w-[100rem] px-5 py-14 lg:px-12 lg:py-20">
      <h1 className="font-display text-5xl leading-none lg:text-[5.5rem]">Checkout</h1>
      {mode !== "live" && (
        <p className="mt-6 max-w-xl border-l-2 border-accent pl-4 text-sm">
          <strong className="font-medium">Test mode.</strong> Prices are samples and no real money is taken.
          {mode === "off" && " You can walk through the whole order, but nothing is sent to us yet."}
        </p>
      )}
      <form ref={form} noValidate onSubmit={submit} className="mt-12 grid gap-14 lg:mt-16 lg:grid-cols-12 lg:gap-8">
        <div className="grid content-start gap-14 lg:col-span-6">
          <Part title="Your details">
            <TextField {...field("name")} label="Full name" max={80} autoComplete="name" />
            <div className="grid gap-6 sm:grid-cols-2">
              <TextField
                {...field("email")}
                label="Email"
                type="email"
                inputMode="email"
                max={120}
                autoComplete="email"
              />
              <TextField {...field("phone")} label="Phone" type="tel" inputMode="tel" max={20} autoComplete="tel" />
            </div>
          </Part>

          <Part title="Delivery">
            <Cards
              name="delivery"
              legend="How should we deliver"
              value={delivery}
              options={deliveries}
              onChange={setDelivery}
            />
            {delivery === "courier" && (
              <>
                <TextField
                  {...field("address")}
                  label="Street and house number"
                  max={200}
                  autoComplete="street-address"
                />
                <div className="grid gap-6 sm:grid-cols-2">
                  <TextField {...field("city")} label="City or regency" max={60} autoComplete="address-level2" />
                  <TextField
                    {...field("postal")}
                    label="Postal code"
                    inputMode="numeric"
                    max={5}
                    autoComplete="postal-code"
                  />
                </div>
                <Dropdown
                  field="province"
                  value={values.province}
                  error={errors.province}
                  onChange={(province) => {
                    setValues((v) => ({ ...v, province }));
                    setErrors((e) => ({ ...e, province: undefined }));
                  }}
                  label="Province"
                  options={provinces}
                  placeholder="Choose a province"
                />
              </>
            )}
            <TextField {...field("note")} label="Note for us (optional)" max={300} long />
          </Part>

          <Part title="Payment">
            <Cards
              name="method"
              legend="How would you like to pay"
              value={method}
              options={methods}
              onChange={setMethod}
            />
          </Part>
        </div>

        <aside aria-labelledby="bag-title" className="lg:col-span-5 lg:col-start-8">
          <div className="mount px-6 pb-8 pt-9 sm:px-9 lg:sticky lg:top-8">
            <h2 id="bag-title" className="font-display text-3xl">
              Your bag
            </h2>
            <ul className="mt-4">
              {lines.map((l) => {
                const id = lineId(l);
                return (
                  <li key={id} className="grid grid-cols-[4.5rem_1fr] gap-4 border-b border-line py-5">
                    <Link
                      href={`/pieces/${l.slug}`}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="relative aspect-[4/5] overflow-hidden rounded-sm bg-line"
                    >
                      <Image src={l.piece.images[0].src} alt="" fill sizes="72px" className="object-cover" />
                    </Link>
                    <div>
                      <div className="flex flex-wrap justify-between gap-x-4">
                        <Link href={`/pieces/${l.slug}`} className="font-display text-xl leading-tight">
                          <span className="link">{l.piece.name}</span>
                        </Link>
                        <p className="tabular-nums">{formatIDR(l.total.idr)}</p>
                      </div>
                      <p className="mt-1 text-sm text-ink-muted">{describe(l)}</p>
                      <div className="mt-2 -ml-3 flex items-center text-sm">
                        <Step
                          label={`One fewer ${l.piece.name}`}
                          disabled={l.quantity === 1}
                          onClick={() => bag.setQuantity(id, l.quantity - 1)}
                        >
                          <path d="M3.5 8h9" />
                        </Step>
                        <span aria-label="Quantity" className="w-5 text-center tabular-nums">
                          {l.quantity}
                        </span>
                        <Step
                          label={`One more ${l.piece.name}`}
                          disabled={l.quantity === MAX_QUANTITY}
                          onClick={() => bag.setQuantity(id, l.quantity + 1)}
                        >
                          <path d="M3.5 8h9M8 3.5v9" />
                        </Step>
                        <button
                          type="button"
                          onClick={() => bag.setQuantity(id, 0)}
                          className="ml-auto min-h-11 cursor-pointer text-ink-muted transition-colors duration-300 hover:text-accent"
                        >
                          <span className="link">
                            Remove<span className="sr-only"> {l.piece.name}</span>
                          </span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <dl className="mt-5 grid grid-cols-[1fr_auto] gap-y-2 text-sm">
              <dt className="text-ink-muted">Delivery</dt>
              <dd className="text-right">Included</dd>
              <dt className="mt-3 self-baseline text-base">Total</dt>
              <dd className="mt-3 text-right tabular-nums">
                <span className="block text-2xl">{formatIDR(total.idr)}</span>
                <span className="text-ink-muted">about {formatUSD(total.usd)}</span>
              </dd>
            </dl>
            <Button type="submit" wide disabled={sending} className="mt-7">
              {sending
                ? "One moment"
                : mode === "off" || method === "transfer"
                  ? "Place test order"
                  : `Pay ${formatIDR(total.idr)}`}
            </Button>
            <p role="alert" className="mt-4 text-sm text-error empty:hidden">
              {failure ||
                (Object.values(errors).some(Boolean) ? "Some details are missing. They are marked in the form." : "")}
            </p>
            <p className="mt-4 text-sm text-ink-muted">Charged in rupiah. The dollar amount is a guide.</p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="grid gap-6">
      <h2 className="flex items-center gap-4 font-display text-3xl after:h-px after:flex-1 after:bg-line">
        <span className="star size-4 text-accent" />
        {title}
      </h2>
      {children}
    </section>
  );
}

function Cards<T extends string>({
  name,
  legend,
  value,
  options,
  onChange,
}: {
  name: string;
  legend: string;
  value: T;
  options: Record<T, { label: string; text: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="grid gap-3 sm:grid-cols-2">
      <legend className="sr-only">{legend}</legend>
      {(Object.entries(options) as [T, { label: string; text: string }][]).map(([id, o]) => (
        <label
          key={id}
          className="cursor-pointer rounded-sm border border-ink-muted/50 bg-surface p-5 transition-colors duration-300 hover:border-accent has-checked:border-accent has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent"
        >
          <input
            type="radio"
            name={name}
            value={id}
            checked={value === id}
            onChange={() => onChange(id)}
            className="peer sr-only"
          />
          <span className="flex items-center justify-between font-medium peer-checked:text-accent peer-checked:[&>.star]:scale-100 peer-checked:[&>.star]:rotate-0">
            {o.label}
            <span className="star size-4 -rotate-90 scale-0 transition-transform duration-500 ease-quiet" />
          </span>
          <span className="mt-1.5 block text-sm text-ink-muted">{o.text}</span>
        </label>
      ))}
    </fieldset>
  );
}

function Step({ label, children, ...props }: { label: string } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      aria-label={label}
      {...props}
      className="grid size-11 cursor-pointer place-items-center transition-colors duration-300 hover:text-accent disabled:cursor-default disabled:text-ink-muted/40"
    >
      <svg
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        aria-hidden="true"
        className="size-4"
      >
        {children}
      </svg>
    </button>
  );
}
