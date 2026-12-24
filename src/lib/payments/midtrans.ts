import "server-only";
import { SAMPLE_DATA } from "@/lib/catalog";
import { deliveries } from "@/lib/delivery";
import type { OrderStatus, PricedLine } from "@/lib/order";
import type { Customer } from "@/lib/order-schema";

/**
 * off:     no key, or real keys while the catalogue still holds sample prices. Orders are tests.
 * sandbox: Midtrans test environment, no real money.
 * live:    real payments.
 */
export function paymentMode(): "off" | "sandbox" | "live" {
  if (!process.env.MIDTRANS_SERVER_KEY) return "off";
  if (process.env.MIDTRANS_IS_PRODUCTION !== "true") return "sandbox";
  return SAMPLE_DATA ? "off" : "live";
}

function call(host: "app" | "api", path: string, init?: RequestInit) {
  const base = paymentMode() === "live" ? `https://${host}.midtrans.com` : `https://${host}.sandbox.midtrans.com`;
  const key = Buffer.from(`${process.env.MIDTRANS_SERVER_KEY}:`).toString("base64");
  return fetch(base + path, {
    ...init,
    headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Basic ${key}` },
    signal: AbortSignal.timeout(15_000),
  });
}

/** Opens a Snap payment and returns the address of its hosted page. */
export async function createPayment(order: string, lines: PricedLine[], total: bigint, c: Customer, finish: string) {
  const address = {
    first_name: c.name,
    phone: c.phone,
    ...(c.delivery !== "boutique" && {
      address: `${c.address}, ${c.province}`,
      city: c.city,
      postal_code: c.postal,
      country_code: "IDN",
    }),
  };
  const response = await call("app", "/snap/v1/transactions", {
    method: "POST",
    body: JSON.stringify({
      transaction_details: { order_id: order, gross_amount: Number(total) },
      credit_card: { secure: true },
      item_details: [
        ...lines.map((l) => ({
          id: l.slug,
          price: Number(l.unit.idr),
          quantity: l.quantity,
          name: l.piece.name.slice(0, 50),
        })),
        ...(deliveries[c.delivery].fee
          ? [{ id: "delivery", price: deliveries[c.delivery].fee, quantity: 1, name: deliveries[c.delivery].label }]
          : []),
      ],
      customer_details: { first_name: c.name, email: c.email, phone: c.phone, shipping_address: address },
      callbacks: { finish },
    }),
  });
  const body = (await response.json().catch(() => ({}))) as { redirect_url?: string };
  if (!response.ok || !body.redirect_url) throw new Error(`Midtrans Snap answered ${response.status}`);
  return body.redirect_url;
}

export async function paymentStatus(order: string): Promise<OrderStatus> {
  const response = await call("api", `/v2/${encodeURIComponent(order)}/status`);
  const body = (await response.json()) as { transaction_status?: string; fraud_status?: string };
  switch (body.transaction_status) {
    case "settlement":
      return "paid";
    case "capture":
      return body.fraud_status === "accept" ? "paid" : "pending";
    case "authorize":
    case "pending":
      return "pending";
    case "deny":
    case "cancel":
    case "expire":
    case "failure":
      return "failed";
    default:
      return "unknown";
  }
}
