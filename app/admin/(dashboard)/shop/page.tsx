import { prisma } from "@/lib/prisma";
import { ProductsView } from "@/components/admin/ProductsView";

export const dynamic = "force-dynamic";

export default async function AdminShopPage() {
  const products = await prisma.product.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] });
  return (
    <ProductsView
      products={products.map(({ createdAt: _c, updatedAt: _u, ...p }) => p)}
      previewPublic={process.env.PREVIEW_PUBLIC === "true"}
    />
  );
}
