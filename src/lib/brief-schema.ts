import { z } from "zod";
import { type BriefItem, type Color, briefItems, colors } from "./brief";
import { type Gem, type Metal, gems, metals } from "./ring/config";

const keys = <T extends string>(o: Record<T, unknown>) => Object.keys(o) as [T, ...T[]];

export const briefSchema = z.object({
  item: z.enum(keys<BriefItem>(briefItems)),
  stones: z.array(z.enum(keys<Gem>(gems))).max(4),
  metal: z.enum(keys<Metal>(metals)),
  color: z.enum(keys<Color>(colors)),
  answer: z.string().max(60),
  idea: z.string().max(600),
  budget: z.string().max(40),
  name: z.string().trim().min(1, "Enter your name").max(80),
  email: z.email("Enter an email address like name@example.com").max(120),
  phone: z.string().max(20),
});
