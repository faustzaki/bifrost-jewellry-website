"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { bag, useBag } from "@/lib/bag";
import { type Delivery, type Method, deliveries, deliveryFee, methods } from "@/lib/delivery";
import { saveDraft, useDraft } from "@/lib/draft";
import { add, formatIDR, formatUSD } from "@/lib/money";
import { MAX_QUANTITY, describe, lineId, priceLine, provinces, sum } from "@/lib/order";
import { type Customer, customerSchema } from "@/lib/order-schema";
import { Button, ButtonLink } from "./button";
import { Cards, Part } from "./cards";
import { Dropdown } from "./dropdown";
import { TextField } from "./fields";
import { Bridge } from "./ornament";

const blank = { name: "", email: "", phone: "", address: "", city: "", province: "", postal: "" };
type Field = keyof typeof blank;
const order: Field[] = ["name", "email", "phone", "address", "city", "province", "postal"];

type Props = { mode: "off" | "sandbox" | "live"; onLeave?: () => void };

/** Used in the panel under the header, and on /checkout for direct links. The next step is /order/confirm. */
export function CheckoutForm(props: Props) {
  const draft = useDraft();
  // A new key fills the form again when the draft appears, for example after a reload.
  return <Form key={draft ? "draft" : "blank"} draft={draft} {...props} />;
}

function Form({ mode, onLeave, draft }: Props & { draft: Customer | null }) {
  const Heading = onLeave ? "h2" : "h1";
  const router = useRouter();
  const lines = useBag()
    .map(priceLine)
    .filter((l) => l !== undefined);
  const [values, setValues] = useState({ ...blank, ...draft });
  const [delivery, setDelivery] = useState<Delivery>(draft?.delivery ?? "standard");
  const [method, setMethod] = useState<Method>(draft?.method ?? "online");
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const form = useRef<HTMLFormElement>(null);
  const goods = sum(lines);
  const total = add(goods, deliveryFee(delivery));

  const field = (name: Exclude<Field, "province">) => ({
    id: name,
    value: values[name],
    error: errors[name],
    onChange: (value: string) => {
      setValues((v) => ({ ...v, [name]: value }));
      setErrors((e) => ({ ...e, [name]: undefined }));
    },
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const customer = customerSchema.safeParse({ ...values, delivery, method });
    if (!customer.success) {
      const found: typeof errors = {};
      for (const issue of customer.error.issues) found[issue.path[0] as Field] ??= issue.message;
      setErrors(found);
      const first = order.find((f) => found[f]);
      if (first) form.current?.querySelector<HTMLElement>(`[data-field=${first}]`)?.focus();
      return;
    }
    saveDraft(customer.data);
    onLeave?.();
    router.push("/order/confirm");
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
              legend="How should we deliver"
              value={delivery}
              options={deliveries}
              onChange={setDelivery}
              className="sm:grid-cols-3"
            />
            {delivery !== "boutique" && (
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
            <Cards legend="How would you like to pay" value={method} options={methods} onChange={setMethod} />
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
              <dd className="text-right tabular-nums">
                {deliveries[delivery].fee ? formatIDR(deliveryFee(delivery).idr) : "Included"}
              </dd>
              <dt className="text-base">Total</dt>
              <dd className="text-right text-xl tabular-nums">{formatIDR(total.idr)}</dd>
              <dt className="sr-only">In dollars</dt>
              <dd className="col-span-2 text-right text-ink-muted tabular-nums">about {formatUSD(total.usd)}</dd>
            </dl>
            <Button type="submit" wide className="mt-5">
              Review your order
            </Button>
            <p role="alert" className="mt-3 text-sm text-error empty:hidden">
              {Object.values(errors).some(Boolean) ? "Some details are missing. They are marked in the form." : ""}
            </p>
          </div>
        </aside>
      </form>
    </div>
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
