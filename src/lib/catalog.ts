import type { StaticImageData } from "next/image";
import bands from "@/assets/bands.jpg";
import boutique from "@/assets/boutique.jpg";
import macro from "@/assets/macro.jpg";
import pave from "@/assets/pave.jpg";
import pendant from "@/assets/pendant.jpg";
import plain from "@/assets/plain.jpg";
import solitaire from "@/assets/solitaire.jpg";
import stones from "@/assets/stones.jpg";
import buckle from "@/assets/pieces/buckle.jpg";
import cubanStar from "@/assets/pieces/cuban-star.jpg";
import diamond from "@/assets/pieces/diamond.jpg";
import emeraldRing from "@/assets/pieces/emerald-ring.jpg";
import emerald from "@/assets/pieces/emerald.jpg";
import glasses from "@/assets/pieces/glasses.jpg";
import grills from "@/assets/pieces/grills.jpg";
import hoops from "@/assets/pieces/hoops.jpg";
import nameNecklace from "@/assets/pieces/name-necklace.jpg";
import phoneCase from "@/assets/pieces/phone-case.jpg";
import piercing from "@/assets/pieces/piercing.jpg";
import rubyRing from "@/assets/pieces/ruby-ring.jpg";
import ruby from "@/assets/pieces/ruby.jpg";
import sapphireRing from "@/assets/pieces/sapphire-ring.jpg";
import sapphire from "@/assets/pieces/sapphire.jpg";
import studs from "@/assets/pieces/studs.jpg";
import tennisBracelet from "@/assets/pieces/tennis-bracelet.jpg";
import tennisNecklace from "@/assets/pieces/tennis-necklace.jpg";
import type { BriefItem } from "./brief";
import type { Price } from "./money";
import type { Metal, RingConfig } from "./ring/config";

/**
 * SAMPLE DATA. Every price, weight and grade below is a placeholder, not a real product.
 * While this is true, live payment keys are ignored. Set it to false only once the real catalogue is in.
 */
export const SAMPLE_DATA = true;

export type Origin = "natural" | "lab_grown";
export const origins: Record<Origin, string> = { natural: "Natural", lab_grown: "Lab-grown" };

export const categories = {
  rings: "Rings",
  necklaces: "Necklaces",
  bracelets: "Bracelets",
  earrings: "Earrings",
  piercings: "Piercings",
  grills: "Grills",
  glasses: "Glasses",
  custom: "Custom chains and objects",
  stones: "Loose stones",
} as const;
export type Category = keyof typeof categories;

export type Piece = {
  slug: string;
  name: string;
  category: Category;
  description: string;
  images: { src: StaticImageData; alt: string }[];
  /** Show the live 3D ring in the gallery, and open the ring designer with it. */
  model?: Partial<RingConfig>;
  /** Opens the custom brief on this kind of object. */
  brief?: BriefItem;
  /** Empty for loose stones. */
  metals: Metal[];
  /** One price per stone origin, or a single price. In gold, where there is a choice of metal. */
  prices: { origin?: Origin; price: Price }[];
  platinumExtra?: Price;
  size?: { label: string; options: string[]; guide?: boolean };
  details: [term: string, value: string][];
};

const price = (idr: number, usd: number): Price => ({ idr: BigInt(idr), usd: BigInt(usd) * BigInt(100) });
const both = (natural: Price, lab: Price): Piece["prices"] => [
  { origin: "natural", price: natural },
  { origin: "lab_grown", price: lab },
];
const all: Metal[] = ["yellow", "rose", "platinum"];
const ring = {
  label: "Ring size (US)",
  options: ["4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9"],
  guide: true,
};
const chain = { label: "Chain length", options: ["45 cm", "50 cm", "55 cm", "60 cm"] };

export const pieces: Piece[] = [
  // Rings
  {
    slug: "solitaire-ring",
    name: "Solitaire ring",
    category: "rings",
    description:
      "One round brilliant, lifted clear of the band by six fine claws. The band narrows as it reaches the stone, so the eye arrives there too.",
    images: [
      { src: solitaire, alt: "Yellow gold solitaire ring standing against a pale plaster step" },
      { src: macro, alt: "Close view of the round diamond and its six claws" },
      { src: boutique, alt: "The solitaire ring on a plinth inside an arched niche" },
    ],
    model: {},
    metals: all,
    prices: both(price(398_000_000, 24_500), price(64_500_000, 3_950)),
    platinumExtra: price(4_500_000, 280),
    size: ring,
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
    slug: "ruby-ring",
    name: "Ruby ring",
    category: "rings",
    description:
      "A cushion-cut ruby in four claws. Yellow gold warms the red, and the open setting lets light in from the sides.",
    images: [{ src: rubyRing, alt: "Yellow gold ring with a cushion-cut ruby" }],
    model: { gem: "ruby", shape: "cushion", carat: 1.8 },
    metals: all,
    prices: both(price(215_000_000, 13_250), price(28_500_000, 1_750)),
    platinumExtra: price(4_500_000, 280),
    size: ring,
    details: [
      ["Stone", "Cushion ruby, 1.80 ct"],
      ["Color", "Vivid red"],
      ["Setting", "Four claws"],
      ["Band", "2.2 mm, narrowing to 1.4 mm"],
    ],
  },
  {
    slug: "emerald-ring",
    name: "Emerald ring",
    category: "rings",
    description:
      "An emerald in the cut named after it. Long steps instead of small facets, so the color stays calm and deep.",
    images: [{ src: emeraldRing, alt: "Yellow gold ring with an emerald-cut emerald" }],
    model: { gem: "emerald", shape: "emerald", carat: 2.2 },
    metals: all,
    prices: both(price(186_000_000, 11_450), price(26_500_000, 1_630)),
    platinumExtra: price(4_500_000, 280),
    size: ring,
    details: [
      ["Stone", "Emerald-cut emerald, 2.20 ct"],
      ["Color", "Vivid green"],
      ["Setting", "Four claws"],
      ["Wear", "Softer than diamond, take off for manual work"],
    ],
  },
  {
    slug: "sapphire-ring",
    name: "Sapphire halo ring",
    category: "rings",
    description: "An oval sapphire inside a ring of small diamonds. The halo throws light back into the blue.",
    images: [{ src: sapphireRing, alt: "Platinum ring with an oval sapphire and a diamond halo" }],
    metals: ["platinum", "yellow", "rose"],
    prices: both(price(172_000_000, 10_600), price(31_500_000, 1_940)),
    platinumExtra: price(4_800_000, 295),
    size: ring,
    details: [
      ["Stone", "Oval sapphire, 1.60 ct"],
      ["Color", "Royal blue"],
      ["Halo", "Small round diamonds, 0.24 ct in total"],
      ["Setting", "Four claws"],
    ],
  },
  {
    slug: "pave-band",
    name: "Pavé band",
    category: "rings",
    description: "Forty small brilliants set in a complete circle. Made to be worn alone, or beside a solitaire.",
    images: [
      { src: pave, alt: "Platinum pavé band standing against a pale plaster step" },
      { src: bands, alt: "Pavé bands stacked with a plain gold band" },
    ],
    metals: ["platinum", "yellow", "rose"],
    prices: both(price(38_500_000, 2_370), price(29_500_000, 1_820)),
    platinumExtra: price(3_200_000, 200),
    size: ring,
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
    category: "rings",
    description:
      "A softly rounded band with nothing added. The inside is curved as well, so it slides on and settles easily.",
    images: [
      { src: plain, alt: "Plain yellow gold band standing on plaster" },
      { src: bands, alt: "The plain gold band stacked between two pavé bands" },
    ],
    metals: all,
    prices: [{ price: price(17_500_000, 1_080) }],
    platinumExtra: price(3_800_000, 235),
    size: ring,
    details: [
      ["Band", "2.4 mm wide, 1.3 mm thick"],
      ["Profile", "Rounded inside and out"],
      ["Finish", "Polished"],
    ],
  },

  // Necklaces
  {
    slug: "tennis-necklace",
    name: "Tennis necklace",
    category: "necklaces",
    description: "A single line of round diamonds, each in its own four claws, growing larger towards the center.",
    images: [{ src: tennisNecklace, alt: "Diamond tennis necklace hanging against a deep blue wall" }],
    metals: ["platinum", "yellow", "rose"],
    prices: both(price(685_000_000, 42_200), price(142_000_000, 8_750)),
    platinumExtra: price(18_500_000, 1_140),
    size: { label: "Length", options: ["40 cm", "42 cm", "45 cm"] },
    details: [
      ["Stones", "Round brilliants, 18.00 ct in total"],
      ["Color", "F to G"],
      ["Clarity", "VS"],
      ["Setting", "Four claws, flexible links"],
      ["Clasp", "Box clasp with safety catch"],
    ],
  },
  {
    slug: "round-pendant",
    name: "Round pendant",
    category: "necklaces",
    description:
      "A round brilliant in four claws on a cable chain. The setting stays behind the stone, so from the front there is almost only diamond.",
    images: [{ src: pendant, alt: "Round diamond pendant in four gold claws on a cable chain" }],
    metals: all,
    prices: both(price(890_000_000, 54_800), price(128_000_000, 7_900)),
    platinumExtra: price(5_200_000, 320),
    size: { label: "Chain length", options: ["40 cm", "45 cm", "50 cm"] },
    details: [
      ["Stone", "Round brilliant, 3.50 ct"],
      ["Color", "F"],
      ["Clarity", "VS1"],
      ["Cut", "Excellent"],
      ["Setting", "Four claws"],
    ],
  },

  // Bracelets
  {
    slug: "tennis-bracelet",
    name: "Tennis bracelet",
    category: "bracelets",
    description:
      "Forty-six round diamonds in one flexible line. It moves with the wrist and catches light from every side.",
    images: [{ src: tennisBracelet, alt: "Yellow gold diamond tennis bracelet on plaster" }],
    metals: all,
    prices: both(price(245_000_000, 15_100), price(58_500_000, 3_600)),
    platinumExtra: price(9_500_000, 585),
    size: { label: "Wrist length", options: ["15 cm", "16 cm", "17 cm", "18 cm", "19 cm", "20 cm"] },
    details: [
      ["Stones", "46 round brilliants, 5.00 ct in total"],
      ["Color", "F to G"],
      ["Clarity", "VS"],
      ["Clasp", "Box clasp with safety catch"],
    ],
  },

  // Earrings
  {
    slug: "diamond-studs",
    name: "Diamond studs",
    category: "earrings",
    description: "A matched pair of round brilliants in six claws, sitting close to the ear.",
    images: [{ src: studs, alt: "Pair of round diamond stud earrings in platinum" }],
    metals: ["platinum", "yellow", "rose"],
    prices: both(price(312_000_000, 19_200), price(48_500_000, 2_990)),
    platinumExtra: price(2_800_000, 175),
    details: [
      ["Stones", "2 round brilliants, 3.00 ct in total"],
      ["Color", "F"],
      ["Clarity", "VS1"],
      ["Backs", "Screw backs"],
    ],
  },
  {
    slug: "diamond-hoops",
    name: "Diamond hoops",
    category: "earrings",
    description: "Slim hoops paved all the way around, so the line of light never breaks as they turn.",
    images: [{ src: hoops, alt: "Pair of yellow gold hoops paved with diamonds" }],
    metals: all,
    prices: both(price(54_000_000, 3_330), price(36_500_000, 2_250)),
    platinumExtra: price(4_200_000, 260),
    details: [
      ["Stones", "80 round brilliants, 0.60 ct in total"],
      ["Diameter", "19 mm"],
      ["Closure", "Hinged post"],
    ],
  },

  // Piercings
  {
    slug: "piercing-set",
    name: "Diamond piercing set",
    category: "piercings",
    description: "A labret stud and a small paved hoop, made to be worn together or apart.",
    images: [{ src: piercing, alt: "Gold labret stud with a diamond beside a small paved hoop" }],
    metals: all,
    prices: both(price(32_500_000, 2_000), price(14_800_000, 910)),
    platinumExtra: price(1_900_000, 120),
    size: { label: "Gauge", options: ["18G (1.0 mm)", "16G (1.2 mm)"] },
    details: [
      ["Stones", "0.25 ct round stud, 21 small brilliants on the hoop"],
      ["Post", "7 mm, flat back"],
      ["Hoop", "8 mm inside"],
      ["Use", "For healed piercings"],
    ],
  },

  // Grills
  {
    slug: "diamond-grills",
    name: "Diamond grills",
    category: "grills",
    description: "Six upper teeth, each cast to your own impression and paved edge to edge.",
    images: [{ src: grills, alt: "Six-tooth yellow gold grill paved with diamonds" }],
    brief: "grills",
    metals: ["yellow", "rose", "platinum"],
    prices: both(price(168_000_000, 10_350), price(74_500_000, 4_590)),
    platinumExtra: price(12_500_000, 770),
    size: { label: "Teeth", options: ["Upper 6", "Upper 8", "Lower 6", "Lower 8"] },
    details: [
      ["Stones", "Round brilliants, about 6.00 ct in total"],
      ["Fit", "Removable, made from a dental impression"],
      ["Wear", "Not for eating or sleeping"],
    ],
  },

  // Glasses
  {
    slug: "diamond-glasses",
    name: "Diamond glasses",
    category: "glasses",
    description: "A light metal frame with one even row of diamonds around each lens.",
    images: [{ src: glasses, alt: "Yellow gold glasses with diamond-set rims and pale blue lenses" }],
    brief: "glasses",
    metals: all,
    prices: both(price(196_000_000, 12_050), price(96_500_000, 5_940)),
    platinumExtra: price(16_500_000, 1_015),
    details: [
      ["Stones", "Round brilliants, about 7.00 ct in total"],
      ["Lenses", "Pale blue tint, can be replaced with prescription"],
      ["Lens width", "47 mm"],
    ],
  },

  // Custom chains and objects
  {
    slug: "cuban-star-chain",
    name: "Cuban chain with star pendant",
    category: "custom",
    description:
      "The star from our emblem, paved and hung on a full diamond Cuban chain. Keep the star, or replace it with your own symbol.",
    images: [{ src: cubanStar, alt: "Paved gold Cuban chain with an eight-point star pendant" }],
    brief: "necklace",
    metals: all,
    prices: both(price(465_000_000, 28_600), price(188_000_000, 11_600)),
    platinumExtra: price(38_000_000, 2_340),
    size: chain,
    details: [
      ["Pendant", "28 mm, paved front"],
      ["Chain", "Cuban links, 8 mm, paved"],
      ["Stones", "Round brilliants, about 16.00 ct in total"],
    ],
  },
  {
    slug: "name-necklace",
    name: "Name necklace",
    category: "custom",
    description: "Your name or word in paved letters on a Cuban chain. Shown here with ours.",
    images: [{ src: nameNecklace, alt: "Paved Cuban chain with a nameplate that reads Bifrost" }],
    brief: "necklace",
    metals: all,
    prices: both(price(385_000_000, 23_700), price(156_000_000, 9_600)),
    platinumExtra: price(32_000_000, 1_970),
    size: chain,
    details: [
      ["Letters", "Up to 8, about 9 mm high"],
      ["Chain", "Cuban links, 6 mm, paved"],
      ["Stones", "Round brilliants, about 12.00 ct in total"],
    ],
  },
  {
    slug: "diamond-buckle",
    name: "Diamond belt buckle",
    category: "custom",
    description:
      "A brushed plate framed in diamonds, with a raised star at its center. The star can become your initials.",
    images: [{ src: buckle, alt: "Gold belt buckle with a diamond frame and star on a dark leather belt" }],
    brief: "buckle",
    metals: ["yellow", "rose", "platinum"],
    prices: both(price(274_000_000, 16_900), price(118_000_000, 7_260)),
    platinumExtra: price(46_000_000, 2_830),
    details: [
      ["Size", "76 × 54 mm"],
      ["Stones", "Round brilliants, about 9.00 ct in total"],
      ["Belt", "Fits straps up to 38 mm"],
    ],
  },
  {
    slug: "diamond-phone-case",
    name: "Diamond phone case",
    category: "custom",
    description:
      "A deep blue case edged in gold and diamonds. Made for your phone model, with your own symbol on the back.",
    images: [{ src: phoneCase, alt: "Dark blue phone case with a diamond border and star" }],
    brief: "phone-case",
    metals: ["yellow", "rose", "platinum"],
    prices: both(price(228_000_000, 14_050), price(89_500_000, 5_510)),
    platinumExtra: price(18_000_000, 1_110),
    details: [
      ["Stones", "Round brilliants, about 8.00 ct in total"],
      ["Case", "Matte shell with metal frame"],
      ["Fit", "Made to order for your model"],
    ],
  },

  // Loose stones
  {
    slug: "loose-diamond",
    name: "Diamond",
    category: "stones",
    description: "A loose diamond for a setting of your choice. Round, oval, cushion or emerald cut.",
    images: [
      { src: diamond, alt: "Three loose diamonds: round, oval and emerald cut" },
      { src: stones, alt: "Loose round brilliant diamonds on dark stone" },
    ],
    model: { gem: "diamond", carat: 1 },
    metals: [],
    prices: both(price(118_000_000, 7_260), price(14_500_000, 890)),
    details: [
      ["Weight", "1.00 ct"],
      ["Color", "F"],
      ["Clarity", "VS1"],
      ["Hardness", "10 on the Mohs scale"],
    ],
  },
  {
    slug: "loose-ruby",
    name: "Ruby",
    category: "stones",
    description:
      "Corundum colored red by chromium. Second only to diamond in hardness, so it suits a ring worn every day.",
    images: [{ src: ruby, alt: "Three loose rubies: cushion, oval and round" }],
    model: { gem: "ruby", shape: "cushion", carat: 1 },
    metals: [],
    prices: both(price(72_000_000, 4_430), price(4_800_000, 295)),
    details: [
      ["Weight", "1.00 ct"],
      ["Color", "Vivid red"],
      ["Hardness", "9 on the Mohs scale"],
    ],
  },
  {
    slug: "loose-emerald",
    name: "Emerald",
    category: "stones",
    description:
      "Green beryl. Nearly every natural emerald holds fine inclusions, and they are part of how it is recognized.",
    images: [{ src: emerald, alt: "Three loose emerald-cut emeralds" }],
    model: { gem: "emerald", shape: "emerald", carat: 1 },
    metals: [],
    prices: both(price(58_000_000, 3_570), price(5_200_000, 320)),
    details: [
      ["Weight", "1.00 ct"],
      ["Color", "Vivid green"],
      ["Hardness", "7.5 to 8 on the Mohs scale"],
    ],
  },
  {
    slug: "loose-sapphire",
    name: "Sapphire",
    category: "stones",
    description: "The same mineral as ruby, colored blue by iron and titanium. Hard, clear and easy to live with.",
    images: [{ src: sapphire, alt: "Three loose sapphires: oval, cushion and round" }],
    model: { gem: "sapphire", shape: "oval", carat: 1 },
    metals: [],
    prices: both(price(54_000_000, 3_330), price(4_600_000, 285)),
    details: [
      ["Weight", "1.00 ct"],
      ["Color", "Royal blue"],
      ["Hardness", "9 on the Mohs scale"],
    ],
  },
];

export const findPiece = (slug: string) => pieces.find((p) => p.slug === slug);
export const inCategory = (category: Category) => pieces.filter((p) => p.category === category);
export const fromPrice = (piece: Piece) =>
  piece.prices.reduce((low, p) => (p.price.idr < low.idr ? p.price : low), piece.prices[0].price);
