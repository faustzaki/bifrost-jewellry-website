import { gems, metals, type Gem, type Metal } from "./ring/config";

/** What can be made to order besides rings. */
export const briefItems = {
  necklace: "Chain or pendant",
  bracelet: "Bracelet",
  earrings: "Earrings or piercing",
  grills: "Grills",
  glasses: "Glasses",
  buckle: "Belt buckle",
  "phone-case": "Phone case",
  other: "Something else",
} as const;
export type BriefItem = keyof typeof briefItems;

/** The one question that matters most for each object. */
export const briefQuestion: Record<BriefItem, { label: string; help: string }> = {
  necklace: { label: "Name, word or symbol", help: "What should hang on the chain?" },
  bracelet: { label: "Wrist size", help: "Around the wrist, in centimeters." },
  earrings: { label: "Style", help: "Studs, hoops, or the place of the piercing." },
  grills: { label: "Which teeth", help: "For example upper six, or lower eight." },
  glasses: { label: "Frame or prescription", help: "A frame you like, or your prescription." },
  buckle: { label: "Initials or symbol", help: "What should stand at the center?" },
  "phone-case": { label: "Phone model", help: "The exact model, so the case fits." },
  other: { label: "What is it", help: "The object, and its rough size." },
};

/** Colors for everything that is not metal or stone: leather, case shells, lacquer and lenses. */
export const colors = {
  none: { label: "No extra color", hex: "" },
  navy: { label: "Navy", hex: "#16296b" },
  black: { label: "Black", hex: "#161616" },
  ivory: { label: "Ivory", hex: "#efe8da" },
  burgundy: { label: "Burgundy", hex: "#5e1524" },
  forest: { label: "Forest", hex: "#1d4231" },
  cognac: { label: "Cognac", hex: "#8a4b24" },
  sky: { label: "Pale blue", hex: "#b9c9dd" },
} as const;
export type Color = keyof typeof colors;

export type Brief = {
  item: BriefItem;
  stones: Gem[];
  metal: Metal;
  color: Color;
  answer: string;
  idea: string;
  budget: string;
  name: string;
  email: string;
  phone: string;
};

export const briefRows = (b: Brief): [string, string][] => [
  ["Piece", briefItems[b.item]],
  [briefQuestion[b.item].label, b.answer.trim() || "To be discussed"],
  ["Stones", b.stones.map((s) => gems[s].label).join(", ") || "To be discussed"],
  ["Metal", metals[b.metal].label],
  ["Color", colors[b.color].label],
  ["Budget", b.budget.trim() || "To be discussed"],
];
