import Link from "next/link";
import type { PublicProduct } from "@/lib/get-products";

/** Coming-soon games as a compact list, so they don't crowd the ones people can buy. */
export function NextList({ products }: { products: PublicProduct[] }) {
  return (
    <ul className="mt-6 flex flex-wrap gap-2.5">
      {products.map((p) => (
        <li key={p.id}>
          <Link
            href={`/shop/${p.slug}`}
            className="border-blue-outline hover:bg-blue-dark hover:border-blue-dark block rounded-full border-2 px-4 py-2.5 font-extrabold hover:text-white"
          >
            {p.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
