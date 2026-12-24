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

const blank = { name: "", email: "", phone: "", address: "", city: "", province: "", postal: "" };
type Field = keyof typeof blank;
const order: Field[] = ["name", "email", "phone", "address", "city", "province", "postal"];

const deliveries = {
  courier: {
    label: "Insured courier",
    text: "Within Indonesia, signed for on arrival.",
  },
  boutique: { label: "Collect at the boutique", text: "We arrange a time when it is ready." },
};
const methods = {
  online: { label: "Pay online", text: "Card, bank account, QRIS or e-wallet." },
  transfer: { label: "Bank transfer", text: "We confirm once it has arrived." },
};

/** Used in the panel under the header, and on /checkout for direct links. */
export function CheckoutForm({ mode, onLeave }: { mode: "off" | "sandbox" | "live"; onLeave?: () => void }) {
  const Heading = onLeave ? "h2" : "h1";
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
    const customer = customerSchema.safeParse({ ...values, delivery, method });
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
      onLeave?.();
      router.push(`/order/complete?order=${body.order}`);
    } catch (error) {
      const known = error instanceof Error && !(error instanceof TypeError) && error.message;
      setFailure(known || "We could not reach the shop. Check your connection and try again.");
      setSending(false);
    }
  }

  if (!lines.length)
    return (
      <div className="px-5 py-20 text-center lg:py-24">
        <Bridge className="mx-auto w-28 text-accent" />
        <Heading className="mt-8 font-display text-4xl leading-none">Your bag is empty</Heading>
        <p className="mx-auto mt-4 max-w-sm text-ink-muted">Pieces you add will wait here until you are ready.</p>
        <div onClick={onLeave}>
          <ButtonLink href="/pieces" className="mt-7">
            See the jewellery
          </ButtonLink>
        </div>
      </div>
    );

  return (
    <div className="mx-auto max-w-[66rem] px-5 pb-12 pt-5 lg:px-8 lg:pb-10 lg:pt-8">
      <div className="flex min-h-9 flex-wrap items-baseline gap-x-5 gap-y-1 pr-12">
        <Heading className="font-display text-4xl leading-none">Checkout</Heading>
        {mode !== "live" && (
          <p className="text-sm text-ink-muted">
            Test mode: {mode === "off" ? "nothing is charged or sent." : "no real money is taken."}
          </p>
        )}
      </div>
      <form
        ref={form}
        noValidate
        onSubmit={submit}
        className="mt-7 grid gap-10 lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:gap-12"
      >
        <div className="grid content-start gap-8 lg:gap-7">
          <Part title="Your details">
            <div className="grid gap-4 sm:grid-cols-3">
              <TextField {...field("name")} label="Full name" max={80} autoComplete="name" className="" />
              <TextField
                {...field("email")}
                label="Email"
                type="email"
                inputMode="email"
                max={120}
                autoComplete="email"
                className=""
              />
              <TextField
                {...field("phone")}
                label="Phone"
                type="tel"
                inputMode="tel"
                max={20}
                autoComplete="tel"
                className=""
              />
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
              <div className="grid gap-4 sm:grid-cols-6">
                <TextField
                  {...field("address")}
                  label="Street and house number"
                  max={200}
                  autoComplete="street-address"
                  className="sm:col-span-4"
                />
                <TextField
                  {...field("postal")}
                  label="Postal code"
                  inputMode="numeric"
                  max={5}
                  autoComplete="postal-code"
                  className="max-w-36 sm:col-span-2"
                />
                <TextField
                  {...field("city")}
                  label="City or regency"
                  max={60}
                  autoComplete="address-level2"
                  className="sm:col-span-3"
                />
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
                  className="sm:col-span-3"
                />
              </div>
            )}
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

        <aside aria-label="Your bag" className="self-start lg:sticky lg:top-6">
          <div className="mount px-5 pb-6 pt-6">
            <ul className="-mt-3">
              {lines.map((l) => {
                const id = lineId(l);
                return (
                  <li key={id} className="grid grid-cols-[3.5rem_1fr] gap-3.5 border-b border-line py-3.5">
                    <div className="relative aspect-[4/5] overflow-hidden rounded-sm bg-line">
                      <Image src={l.piece.images[0].src} alt="" fill sizes="56px" className="object-cover" />
                    </div>
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <Link
                          href={`/pieces/${l.slug}`}
                          onClick={onLeave}
                          className="font-display text-lg leading-tight"
                        >
                          <span className="link">{l.piece.name}</span>
                        </Link>
                        <p className="shrink-0 text-sm tabular-nums">{formatIDR(l.total.idr)}</p>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-muted">{describe(l)}</p>
                      <div className="-mb-2 -ml-3 flex items-center text-sm">
                        <Step
                          label={`One fewer ${l.piece.name}`}
                          disabled={l.quantity === 1}
                          onClick={() => bag.setQuantity(id, l.quantity - 1)}
                        >
                          <path d="M3.5 8h9" />
                        </Step>
                        <span aria-label="Quantity" className="w-4 text-center tabular-nums">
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
            <dl className="mt-4 grid grid-cols-[auto_1fr] items-baseline gap-y-1 text-sm">
              <dt className="text-ink-muted">Delivery</dt>
              <dd className="text-right">Included</dd>
              <dt className="text-base">Total</dt>
              <dd className="text-right text-xl tabular-nums">{formatIDR(total.idr)}</dd>
              <dt className="sr-only">In dollars</dt>
              <dd className="col-span-2 text-right text-ink-muted tabular-nums">about {formatUSD(total.usd)}</dd>
            </dl>
            <Button type="submit" wide disabled={sending} className="mt-5">
              {sending
                ? "One moment"
                : mode === "off" || method === "transfer"
                  ? "Place test order"
                  : `Pay ${formatIDR(total.idr)}`}
            </Button>
            <p role="alert" className="mt-3 text-sm text-error empty:hidden">
              {failure ||
                (Object.values(errors).some(Boolean) ? "Some details are missing. They are marked in the form." : "")}
            </p>
          </div>
        </aside>
      </form>
    </div>
  );
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section aria-label={title} className="grid gap-4">
      <h3 className="flex items-center gap-3 text-base font-medium after:h-px after:flex-1 after:bg-line">
        <span className="star size-3.5 text-accent" />
        {title}
      </h3>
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
          className="cursor-pointer rounded-sm border border-ink-muted/50 bg-surface px-4 py-3 transition-colors duration-300 hover:border-accent has-checked:border-accent has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent"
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
          <span className="mt-0.5 block text-sm leading-snug text-ink-muted">{o.text}</span>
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
