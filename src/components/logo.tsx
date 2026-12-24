/** The two marks take turns every few seconds. Resting the pointer on them holds the current one. */
export function Logo({ still = false }: { still?: boolean }) {
  if (still) return <span className="wordmark w-36" />;
  return (
    <span className="logo">
      <span className="wordmark w-36 lg:w-48" />
      <span className="seal">
        <span className="emblem h-14 lg:h-16" />
      </span>
    </span>
  );
}
