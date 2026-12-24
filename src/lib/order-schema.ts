import { z } from "zod";
import { type Origin, origins } from "./catalog";
import { MAX_LINES, MAX_QUANTITY } from "./order";
import { type Metal, metals } from "./ring/config";

// Kept apart from order.ts so that the bag, which every page shows, does not load the validator.

const lineSchema = z.object({
  slug: z.string().max(60),
  metal: z.enum(Object.keys(metals) as [Metal, ...Metal[]]).optional(),
  origin: z.enum(Object.keys(origins) as [Origin, ...Origin[]]).optional(),
  size: z.string().max(20).optional(),
  quantity: z.number().int().min(1).max(MAX_QUANTITY),
});
const text = (max: number, message: string) => z.string().trim().min(1, message).max(max, "This is too long");

const contact = {
  name: text(80, "Enter your full name"),
  email: z.email("Enter an email address like name@example.com").max(120),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{8,20}$/, "Enter a phone number, digits only"),
  note: z.string().trim().max(300).optional(),
  method: z.enum(["online", "transfer"]),
};

export const customerSchema = z.discriminatedUnion("delivery", [
  z.object({ delivery: z.literal("boutique"), ...contact }),
  z.object({
    delivery: z.literal(["standard", "express"]),
    ...contact,
    address: text(200, "Enter the street and house number"),
    city: text(60, "Enter the city or regency"),
    province: text(60, "Choose a province"),
    postal: z
      .string()
      .trim()
      .regex(/^\d{5}$/, "A postal code has 5 digits"),
  }),
]);
export type Customer = z.infer<typeof customerSchema>;

export const checkoutSchema = z.object({
  lines: z.array(lineSchema).min(1, "Your bag is empty").max(MAX_LINES),
  customer: customerSchema,
});
