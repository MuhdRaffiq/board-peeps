import { PrismaClient } from "@prisma/client";
import { PRODUCTS } from "./shop-seed-data";

const prisma = new PrismaClient();

// Safe to re-run: only adds shop games that are missing. It never overwrites
// edits made in the admin, and never touches bookings, slots or the library.
async function main() {
  let added = 0;
  for (const [i, product] of PRODUCTS.entries()) {
    const existing = await prisma.product.findUnique({ where: { slug: product.slug } });
    if (existing) continue;
    await prisma.product.create({ data: { ...product, sortOrder: (i + 1) * 10 } });
    added++;
  }
  console.log(`Added ${added} shop games, left ${PRODUCTS.length - added} as they were.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
