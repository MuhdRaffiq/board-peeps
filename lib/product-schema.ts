import { z } from "zod";

const text = (max: number) => z.string().trim().max(max).optional().nullable();
const score = z.number().int().min(1).max(5).optional().nullable();

export const productSchema = z.object({
  title: z.string().trim().min(1).max(160),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes."),
  availability: z.enum(["AVAILABLE", "OUT_OF_STOCK", "COMING_SOON"]),
  priceRM: z.number().int().min(1).max(20000).optional().nullable(),
  complexity: z.enum(["Casual", "Medium", "Heavy"]).optional().nullable(),
  players: text(20),
  playTime: text(40),
  verdict: text(160),
  review: text(6000),
  goodFor: text(1000),
  skipIf: text(1000),
  complexityScore: score,
  cinemaScore: score,
  imageUrl: text(500),
  instagramUrl: z
    .string()
    .trim()
    .max(300)
    .regex(/^https:\/\/(www\.)?instagram\.com\//, "Use a full instagram.com link.")
    .optional()
    .nullable(),
  isPublished: z.boolean(),
  sortOrder: z.number().int().min(0).max(9999),
});
