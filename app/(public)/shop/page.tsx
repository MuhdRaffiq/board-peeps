import { getProducts } from "@/lib/get-products";
import { NextList } from "@/components/shop/NextList";
import { ProductCard } from "@/components/shop/ProductCard";

export const metadata = {
  title: "Shop",
  description: "Heavy board games we can order in for you, with our own reviews.",
};
export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const products = await getProducts();
  const main = [
    ...products.filter((p) => p.availability === "AVAILABLE"),
    ...products.filter((p) => p.availability === "OUT_OF_STOCK"),
  ];
  const next = products.filter((p) => p.availability === "COMING_SOON");

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-10">
      <h1 className="font-display text-[38px] leading-tight font-extrabold sm:text-[48px]">The shop</h1>
      <p className="mt-2 max-w-[60ch] text-[17px] font-semibold">
        A short list on purpose. Prices are estimates until we confirm stock with our supplier.
      </p>
      {products.length === 0 && <p className="mt-10 font-bold">No games are listed yet. Check back soon.</p>}
      {main.length > 0 && (
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 bp:gap-x-12">
          {main.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
      {next.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-[28px] leading-tight font-bold">Next on our table</h2>
          <p className="mt-1.5 max-w-[60ch] text-[17px] font-semibold">
            Coming soon. Open a game to hear from us when we can get it.
          </p>
          <NextList products={next} />
        </section>
      )}
    </div>
  );
}
