import type { Metadata } from "next";
import { Suspense } from "react";
import { OrderResult } from "@/components/order-result";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = { title: "Your order" };

export default function CompletePage() {
  return (
    <PageShell>
      <Suspense fallback={<div className="min-h-[70vh]" />}>
        <OrderResult />
      </Suspense>
    </PageShell>
  );
}
