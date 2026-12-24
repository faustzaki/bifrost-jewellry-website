import type { StaticImageData } from "next/image";
import bands from "@/assets/bands.jpg";
import boutique from "@/assets/boutique.jpg";
import macro from "@/assets/macro.jpg";
import pave from "@/assets/pave.jpg";
import pendant from "@/assets/pendant.jpg";
import plain from "@/assets/plain.jpg";
import solitaire from "@/assets/solitaire.jpg";
import type { Price } from "./money";
import type { Metal } from "./ring/config";

/**
 * SAMPLE DATA. Every price, weight and grade below is a placeholder, not a real product.
 * Replace them with the real catalogue, then set this to false to remove the notice on the pages.
 */
export const SAMPLE_DATA = true;

export type Origin = "natural" | "lab_grown";
export const origins: Record<Origin, string> = { natural: "Natural", lab_grown: "Lab-grown" };

export type Piece = {
  slug: string;
  name: string;
  kind: string;
  note: string;
  description: string;
  images: { src: StaticImageData; alt: string }[];
  /** Show the live 3D ring in the gallery. */
  model?: boolean;
  metals: Metal[];
  /** One price per stone origin, or a single price for a piece without stones. In yellow gold. */
  prices: { origin?: Origin; price: Price }[];
  platinumExtra: Price;
  /** US ring sizes. */
  sizes?: number[];
  details: [term: string, value: string][];
};

const price = (idr: number, usd: number): Price => ({ idr: BigInt(idr), usd: BigInt(usd) * BigInt(100) });
const sizes = [4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5, 8, 8.5, 9];

export const pieces: Piece[] = [
  {
    slug: "solitaire-ring",
    name: "Solitaire ring",
    kind: "Ring",
    note: "A single stone, held simply",
    description:
      "One round brilliant, lifted clear of the band by six fine claws. The band narrows as it reaches the stone, so the eye arrives there too.",
    images: [
      { src: solitaire, alt: "Yellow gold solitaire ring standing against a pale plaster step" },
      { src: macro, alt: "Close view of the round diamond and its six claws" },
      { src: boutique, alt: "The solitaire ring on a plinth inside an arched niche" },
    ],
    model: true,
    metals: ["yellow", "rose", "platinum"],
    prices: [
      { origin: "natural", price: price(398_000_000, 24_500) },
      { origin: "lab_grown", price: price(64_500_000, 3_950) },
    ],
    platinumExtra: price(4_500_000, 280),
    sizes,
    details: [
      ["Stone", "Round brilliant, 2.00 ct"],
      ["Color", "F"],
      ["Clarity", "VS1"],
      ["Cut", "Excellent"],
      ["Setting", "Six claws, open gallery"],
      ["Band", "2.2 mm, narrowing to 1.4 mm"],
    ],
  },
  {
    slug: "round-pendant",
    name: "Round pendant",
    kind: "Necklace",
    note: "Light, close to the skin",
    description:
      "A round brilliant in four claws on a cable chain. The setting stays behind the stone, so from the front there is almost only diamond.",
    images: [{ src: pendant, alt: "Round diamond pendant in four gold claws on a cable chain" }],
    metals: ["yellow", "rose", "platinum"],
    prices: [
      { origin: "natural", price: price(890_000_000, 54_800) },
      { origin: "lab_grown", price: price(128_000_000, 7_900) },
    ],
    platinumExtra: price(5_200_000, 320),
    details: [
      ["Stone", "Round brilliant, 3.50 ct"],
      ["Color", "F"],
      ["Clarity", "VS1"],
      ["Cut", "Excellent"],
      ["Setting", "Four claws"],
      ["Chain", "Cable, 45 cm"],
    ],
  },
  {
    slug: "pave-band",
    name: "Pavé band",
    kind: "Ring",
    note: "A full circle of small stones",
    description: "Forty small brilliants set in a complete circle. Made to be worn alone, or beside a solitaire.",
    images: [
      { src: pave, alt: "Platinum pavé band standing against a pale plaster step" },
      { src: bands, alt: "Pavé bands stacked with a plain gold band" },
    ],
    metals: ["platinum", "yellow", "rose"],
    prices: [
      { origin: "natural", price: price(38_500_000, 2_370) },
      { origin: "lab_grown", price: price(29_500_000, 1_820) },
    ],
    platinumExtra: price(3_200_000, 200),
    sizes,
    details: [
      ["Stones", "40 round brilliants, 0.30 ct in total"],
      ["Color", "F to G"],
      ["Clarity", "VS"],
      ["Band", "1.7 mm"],
      ["Resizing", "Not possible, stones run the full circle"],
    ],
  },
  {
    slug: "plain-band",
    name: "Plain band",
    kind: "Ring",
    note: "Made to be worn every day",
    description:
      "A softly rounded band with nothing added. The inside is curved as well, so it slides on and settles easily.",
    images: [
      { src: plain, alt: "Plain yellow gold band standing on plaster" },
      { src: bands, alt: "The plain gold band stacked between two pavé bands" },
    ],
    metals: ["yellow", "rose", "platinum"],
    prices: [{ price: price(17_500_000, 1_080) }],
    platinumExtra: price(3_800_000, 235),
    sizes,
    details: [
      ["Band", "2.4 mm wide, 1.3 mm thick"],
      ["Profile", "Rounded inside and out"],
      ["Finish", "Polished"],
    ],
  },
];

export const findPiece = (slug: string) => pieces.find((p) => p.slug === slug);
export const fromPrice = (piece: Piece) =>
  piece.prices.reduce((low, p) => (p.price.idr < low.idr ? p.price : low), piece.prices[0].price);
