import { z } from "zod";

export const gameSchema = z.object({
  title: z.string().trim().min(1).max(160),
  owner: z.enum(["Aidiel", "Raffiq"]),
  complexity: z.enum(["Casual", "Medium", "Heavy"]),
  type: z.string().trim().min(1).max(60),
  maxPlayers: z.number().int().min(1).max(30),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  description: z.string().trim().max(2000).optional().nullable(),
  adminReview: z.string().trim().max(4000).optional().nullable(),
  adminRating: z.number().min(1).max(10).optional().nullable(),
});
