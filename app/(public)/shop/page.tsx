import { getProducts } from "@/lib/get-products";
import { ProductCard } from "@/components/shop/ProductCard";

export const metadata = {
  title: "Shop",
  description: "Heavy board games we can order in for you, with our own reviews.",
};
export const dynamic = "force-dynamic";

const ORDER = { AVAILABLE: 0, OUT_OF_STOCK: 1, COMING_SOON: 2 };

export default async function ShopPage() {
  const products = [...(await getProducts())].sort((a, b) => ORDER[a.availability] - ORDER[b.availability]);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10">
      <h1 className="font-display text-[38px] leading-tight font-extrabold sm:text-[48px]">The shop</h1>
      <p className="mt-2 max-w-[60ch] text-[17px] font-semibold">
        A short list on purpose. Prices are estimates until we confirm stock with our supplier.
      </p>
      {products.length === 0 ? (
        <p className="mt-10 font-bold">No games are listed yet. Check back soon.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 bp:grid-cols-4 bp:gap-x-8">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
