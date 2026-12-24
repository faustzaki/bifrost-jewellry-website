import type { Metadata } from "next";
import { Suspense } from "react";
import { BriefForm } from "@/components/brief-form";
import { PageShell } from "@/components/page-shell";

export const metadata: Metadata = {
  title: "Custom pieces",
  description:
    "Chains, grills, glasses, belt buckles, phone cases and other objects set with diamonds and colored stones.",
};

export default function BriefPage() {
  return (
    <PageShell>
      <Suspense fallback={<div className="min-h-screen" />}>
        <BriefForm />
      </Suspense>
    </PageShell>
  );
}
