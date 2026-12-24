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
  bracelet: { label: "Wrist size", help: "Measure around the wrist, in centimeters." },
  earrings: { label: "Style", help: "For example studs, hoops, or the place of the piercing." },
  grills: { label: "Which teeth", help: "For example upper six, or lower eight." },
  glasses: { label: "Frame or prescription", help: "A frame you like, or whether the lenses need a prescription." },
  buckle: { label: "Initials or symbol", help: "What should stand at the center?" },
  "phone-case": { label: "Phone model", help: "The exact model, so the case fits." },
  other: { label: "What is it", help: "The object, and its rough size." },
};
