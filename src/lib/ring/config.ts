export const metals = {
  yellow: { label: "Yellow gold", color: "#f3d29c", swatch: "#d9ae6c" },
  rose: { label: "Rose gold", color: "#efc3ad", swatch: "#d9a48c" },
  platinum: { label: "Platinum", color: "#e2e0dc", swatch: "#c9c7c2" },
} as const;
export const shapes = { round: "Round", oval: "Oval", cushion: "Cushion", emerald: "Emerald" } as const;
export const widths = { slim: "Slim", classic: "Classic", bold: "Bold" } as const;
export const bands = { plain: "Plain", pave: "Pavé" } as const;

/** absorb: how strongly each primary fades per stone radius travelled. ior: refraction. */
export const gems = {
  diamond: { label: "Diamond", absorb: [0, 0, 0], ior: 2.418 },
  ruby: { label: "Ruby", absorb: [0.12, 3, 2.1], ior: 1.95 },
  emerald: { label: "Emerald", absorb: [2, 0.28, 0.95], ior: 1.9 },
  sapphire: { label: "Sapphire", absorb: [1.35, 0.72, 0.06], ior: 1.95 },
} as const;

export type Gem = keyof typeof gems;
export type Metal = keyof typeof metals;
export type Shape = keyof typeof shapes;
export type Width = keyof typeof widths;
export type Band = keyof typeof bands;

export type RingConfig = { gem: Gem; metal: Metal; shape: Shape; carat: number; width: Width; band: Band };

export const defaultRing: RingConfig = {
  gem: "diamond",
  metal: "yellow",
  shape: "round",
  carat: 2,
  width: "classic",
  band: "plain",
};
export const CARAT = { min: 0.5, max: 3, step: 0.1 };
