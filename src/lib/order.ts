import { type Origin, type Piece, findPiece, origins } from "./catalog";
import { type Price, add } from "./money";
import { type Metal, metals } from "./ring/config";

export const MAX_QUANTITY = 5;
export const MAX_LINES = 20;

export type Line = { slug: string; metal?: Metal; origin?: Origin; size?: string; quantity: number };

export const lineId = (l: Omit<Line, "quantity">) => [l.slug, l.metal, l.origin, l.size].join("|");

/** The price of one piece as configured, or undefined when that combination does not exist. */
export function unitPrice(piece: Piece, metal?: Metal, origin?: Origin): Price | undefined {
  if (piece.metals.length ? !metal || !piece.metals.includes(metal) : metal) return;
  const base = piece.prices.find((p) => p.origin === origin)?.price;
  if (!base) return;
  return metal === "platinum" && piece.platinumExtra ? add(base, piece.platinumExtra) : base;
}

export type PricedLine = Line & { piece: Piece; unit: Price; total: Price };

/** Looks a line up in the catalogue. Prices always come from here, never from the browser. */
export function priceLine(line: Line): PricedLine | undefined {
  if (!Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > MAX_QUANTITY) return;
  const piece = findPiece(line.slug);
  const unit = piece && unitPrice(piece, line.metal, line.origin);
  if (!piece || !unit || (line.size && !piece.size?.options.includes(line.size))) return;
  const n = BigInt(line.quantity);
  return { ...line, piece, unit, total: { idr: unit.idr * n, usd: unit.usd * n } };
}

export const sum = (lines: PricedLine[]): Price =>
  lines.reduce((t, l) => add(t, l.total), { idr: BigInt(0), usd: BigInt(0) });

export const describe = (l: Line) =>
  [l.metal && metals[l.metal].label, l.origin && origins[l.origin], l.size].filter(Boolean).join(", ");

export const ORDER_NUMBER = /^BJ-\d{6}-[A-Z0-9]{8}$/;

/** What the browser gets back, and keeps for the confirmation page. Amounts are strings: JSON has no BigInt. */
export type OrderReceipt = { order: string; total: string; redirect?: string };
export type OrderStatus = "test" | "paid" | "pending" | "failed" | "unknown";

export const provinces = [
  "Aceh",
  "Bali",
  "Banten",
  "Bengkulu",
  "DI Yogyakarta",
  "DKI Jakarta",
  "Gorontalo",
  "Jambi",
  "Jawa Barat",
  "Jawa Tengah",
  "Jawa Timur",
  "Kalimantan Barat",
  "Kalimantan Selatan",
  "Kalimantan Tengah",
  "Kalimantan Timur",
  "Kalimantan Utara",
  "Kepulauan Bangka Belitung",
  "Kepulauan Riau",
  "Lampung",
  "Maluku",
  "Maluku Utara",
  "Nusa Tenggara Barat",
  "Nusa Tenggara Timur",
  "Papua",
  "Papua Barat",
  "Papua Barat Daya",
  "Papua Pegunungan",
  "Papua Selatan",
  "Papua Tengah",
  "Riau",
  "Sulawesi Barat",
  "Sulawesi Selatan",
  "Sulawesi Tengah",
  "Sulawesi Tenggara",
  "Sulawesi Utara",
  "Sumatera Barat",
  "Sumatera Selatan",
  "Sumatera Utara",
];
