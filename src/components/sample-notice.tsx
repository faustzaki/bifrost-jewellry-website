import { SAMPLE_DATA } from "@/lib/catalog";

export function SampleNotice({ className = "" }: { className?: string }) {
  if (!SAMPLE_DATA) return null;
  return (
    <p className={`rounded-sm border border-line bg-surface px-4 py-3 text-sm text-ink-muted ${className}`}>
      Sample data. Prices and specifications are placeholders, and orders are tests, until the store opens.
    </p>
  );
}
