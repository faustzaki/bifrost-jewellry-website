import Link from "next/link";
import { PageShell } from "@/components/page-shell";

export default function NotFound() {
  return (
    <PageShell>
      <div className="mx-auto max-w-[100rem] px-5 py-28 lg:px-12 lg:py-40">
        <h1 className="font-display text-5xl leading-none lg:text-[5.5rem]">This page is not here</h1>
        <p className="mt-6 max-w-md text-lg text-ink-muted">The link may be old, or the piece may have been renamed.</p>
        <Link
          href="/pieces"
          className="mt-10 inline-flex min-h-12 items-center rounded-full bg-accent px-8 text-canvas transition-opacity duration-300 hover:opacity-85"
        >
          See all pieces
        </Link>
      </div>
    </PageShell>
  );
}
