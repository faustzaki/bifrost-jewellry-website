import { deliveryFee } from "@/lib/delivery";
import { type OrderReceipt, priceLine, sum } from "@/lib/order";
import { checkoutSchema } from "@/lib/order-schema";
import { createPayment, paymentMode } from "@/lib/payments/midtrans";

const fail = (error: string, status: number) => Response.json({ error }, { status });

function orderNumber() {
  const date = new Date().toISOString().slice(2, 10).replaceAll("-", "");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const tail = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => alphabet[b % 32]).join("");
  return `BJ-${date}-${tail}`;
}

export async function POST(request: Request) {
  const parsed = checkoutSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0].message, 400);

  const { customer } = parsed.data;
  const lines = parsed.data.lines.map(priceLine);
  if (!lines.every((l) => l !== undefined))
    return fail("A piece in your bag has changed. Remove it and add it again.", 409);

  const total = sum(lines).idr + deliveryFee(customer.delivery).idr;
  const order = orderNumber();
  const receipt: OrderReceipt = { order, total: total.toString() };

  // Transfers need stored orders and someone to check them, so for now they are always tests.
  if (customer.method === "online" && paymentMode() !== "off") {
    try {
      const finish = new URL(`/order/complete?order=${order}`, request.url).href;
      receipt.redirect = await createPayment(order, lines, total, customer, finish);
    } catch (error) {
      console.error("Checkout failed", order, error);
      return fail("The payment page could not be opened. You have not been charged. Please try again.", 502);
    }
  }
  return Response.json(receipt, { status: 201 });
}
