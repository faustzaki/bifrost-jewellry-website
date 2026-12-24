import type { NextRequest } from "next/server";
import { ORDER_NUMBER, type OrderStatus } from "@/lib/order";
import { paymentMode, paymentStatus } from "@/lib/payments/midtrans";

export async function GET(request: NextRequest) {
  const order = request.nextUrl.searchParams.get("order") ?? "";
  if (!ORDER_NUMBER.test(order)) return Response.json({ error: "Unknown order number" }, { status: 400 });
  let status: OrderStatus = "test";
  if (paymentMode() !== "off") status = await paymentStatus(order).catch(() => "unknown" as const);
  return Response.json({ status });
}
