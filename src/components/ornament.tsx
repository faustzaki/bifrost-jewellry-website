/** Small marks taken from the emblem: its star, and the bridge it stands on. */

/** A hairline that draws outwards from a star. */
export function StarRule({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`star-rule ${className}`}>
      <span className="star size-4" />
    </div>
  );
}

/** The bridge: four fine arcs under a star. */
export function Bridge({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 74" fill="none" stroke="currentColor" aria-hidden="true" className={`bridge ${className}`}>
      {[68, 62, 56, 50].map((r) => (
        <path key={r} pathLength={1} strokeWidth="1" d={`M${80 - r} 73a${r} ${r * 0.72} 0 0 1 ${r * 2} 0`} />
      ))}
      <path
        className="bridge-star"
        fill="currentColor"
        stroke="none"
        d="M80 0l1.5 9.2 3.4-2.1-2.1 3.4 6.7 1.5-6.7 1.5 2.1 3.4-3.4-2.1L80 24l-1.5-9.2-3.4 2.1 2.1-3.4L70.5 12l6.7-1.5-2.1-3.4 3.4 2.1z"
      />
    </svg>
  );
}
