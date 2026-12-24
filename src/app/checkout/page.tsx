import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";
import { PageShell } from "@/components/page-shell";
import { paymentMode } from "@/lib/payments/midtrans";

export const metadata: Metadata = { title: "Checkout", description: "Review your bag, choose delivery and pay." };

export default function CheckoutPage() {
  return (
    <PageShell>
      <div className="min-h-[60vh] py-6 lg:py-10">
        <CheckoutForm mode={paymentMode()} />
      </div>
    </PageShell>
  );
}
