export const metals = {
  yellow: { label: "Yellow gold", color: "#f3d29c", swatch: "#d9ae6c" },
  rose: { label: "Rose gold", color: "#efc3ad", swatch: "#d9a48c" },
  platinum: { label: "Platinum", color: "#e2e0dc", swatch: "#c9c7c2" },
} as const;
export const shapes = { round: "Round", oval: "Oval", cushion: "Cushion", emerald: "Emerald" } as const;
export const widths = { slim: "Slim", classic: "Classic", bold: "Bold" } as const;
export const bands = { plain: "Plain", pave: "Pavé" } as const;

export type Metal = keyof typeof metals;
export type Shape = keyof typeof shapes;
export type Width = keyof typeof widths;
export type Band = keyof typeof bands;

export type RingConfig = { metal: Metal; shape: Shape; carat: number; width: Width; band: Band };

export const defaultRing: RingConfig = { metal: "yellow", shape: "round", carat: 2, width: "classic", band: "plain" };
export const CARAT = { min: 0.5, max: 3, step: 0.1 };
