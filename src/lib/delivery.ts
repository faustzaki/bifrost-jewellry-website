import type { Price } from "./money";

/** PLACEHOLDER options and fee. Replace with the real couriers before launch. */
export const deliveries = {
  standard: { label: "Insured courier", text: "Within Indonesia, signed for on arrival.", fee: 0, feeUsd: 0 },
  express: { label: "Insured express", text: "The same, with priority handling.", fee: 350_000, feeUsd: 22 },
  boutique: { label: "Collect at the boutique", text: "We arrange a time when it is ready.", fee: 0, feeUsd: 0 },
} as const;
export type Delivery = keyof typeof deliveries;

export const deliveryFee = (d: Delivery): Price => ({
  idr: BigInt(deliveries[d].fee),
  usd: BigInt(deliveries[d].feeUsd) * BigInt(100),
});

export const methods = {
  online: { label: "Pay online", text: "Card, bank account, QRIS or e-wallet." },
  transfer: { label: "Bank transfer", text: "We confirm once it has arrived." },
} as const;
export type Method = keyof typeof methods;
