import Link from "next/link";
import type { PublicProduct } from "@/lib/get-products";
import { GameBox } from "@/components/shop/GameBox";
import { AvailabilityTag, facts } from "@/components/shop/bits";

export function ProductCard({ product }: { product: PublicProduct }) {
  const meta = facts(product);
  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="pr-1.5 pb-1.5 transition-transform duration-200 group-hover:-translate-y-1">
        <GameBox
          slug={product.slug}
          title={product.title}
          imageUrl={product.imageUrl}
          sizes="(min-width: 900px) 370px, 45vw"
          dimmed={product.availability === "OUT_OF_STOCK"}
        />
      </div>
      <h3 className="font-display group-hover:text-blue mt-3 text-[18px] leading-tight font-bold sm:text-[20px]">
        {product.title}
      </h3>
      {meta && <p className="text-ink-soft mt-1 text-[14px] font-semibold">{meta}</p>}
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
        {product.availability !== "COMING_SOON" && product.priceRM != null && (
          <span className="text-[16px] font-black">RM{product.priceRM}</span>
        )}
        <AvailabilityTag availability={product.availability} />
      </div>
    </Link>
  );
}
