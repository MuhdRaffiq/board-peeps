import { cache } from "react";
import type { Product } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type PublicProduct = Omit<Product, "createdAt" | "updatedAt" | "isPublished" | "sortOrder">;

const publicSelect = {
  id: true,
  slug: true,
  title: true,
  availability: true,
  priceRM: true,
  complexity: true,
  players: true,
  playTime: true,
  verdict: true,
  review: true,
  goodFor: true,
  skipIf: true,
  complexityScore: true,
  cinemaScore: true,
  imageUrl: true,
  instagramUrl: true,
  hasPreview: true,
} as const;

export const getProducts = cache(
  (): Promise<PublicProduct[]> =>
    prisma.product.findMany({
      where: { isPublished: true },
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      select: publicSelect,
    })
);

export const getProduct = cache(
  (slug: string): Promise<PublicProduct | null> =>
    prisma.product.findFirst({ where: { slug, isPublished: true }, select: publicSelect })
);
