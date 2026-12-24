import type { Metadata } from "next";
import { ConfirmOrder } from "@/components/confirm-order";
import { PageShell } from "@/components/page-shell";
import { paymentMode } from "@/lib/payments/midtrans";

export const metadata: Metadata = { title: "Confirm your order" };

export default function ConfirmPage() {
  return (
    <PageShell>
      <div className="min-h-[70vh]">
        <ConfirmOrder mode={paymentMode()} />
      </div>
    </PageShell>
  );
}
