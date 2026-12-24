import type { Metadata } from "next";
import { Suspense } from "react";
import { PageShell } from "@/components/page-shell";
import { RingDesigner } from "@/components/ring-designer";

export const metadata: Metadata = {
  title: "Design a ring",
  description: "Choose the stone, metal and band, and see the ring in 3D as you go.",
};

export default function CustomPage() {
  return (
    <PageShell>
      {/* The design lives in the address, so it is read in the browser. */}
      <Suspense fallback={<div className="min-h-screen" />}>
        <RingDesigner />
      </Suspense>
    </PageShell>
  );
}
