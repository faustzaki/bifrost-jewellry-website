// Original line drawings, standing in until real product photography exists.
const shapes = {
  solitaire: (
    <>
      <circle cx="100" cy="128" r="52" />
      <circle cx="100" cy="128" r="46" />
      <path d="M80 66 L90 52 H110 L120 66 L100 84 Z M80 66 H120 M90 52 L94 66 L100 84 L106 66 L110 52" />
    </>
  ),
  band: (
    <>
      <ellipse cx="100" cy="100" rx="66" ry="30" />
      <ellipse cx="100" cy="92" rx="66" ry="30" />
      <path d="M34 92 v8 M166 92 v8" />
    </>
  ),
  pendant: (
    <>
      <path d="M40 30 Q100 150 160 30" />
      <path d="M100 90 L122 122 Q124 146 100 148 Q76 146 78 122 Z M78 122 H122 M100 90 L90 122 L100 148 L110 122 Z" />
    </>
  ),
};

export type LineArtShape = keyof typeof shapes;

export function LineArt({
  shape,
  className,
}: {
  shape: LineArtShape;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      vectorEffect="non-scaling-stroke"
      aria-hidden="true"
      className={className}
    >
      {shapes[shape]}
    </svg>
  );
}
