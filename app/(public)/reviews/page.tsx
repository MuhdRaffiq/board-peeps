import Link from "next/link";
import { getProducts } from "@/lib/get-products";
import { GameBox } from "@/components/shop/GameBox";
import { Score, facts } from "@/components/shop/bits";

export const metadata = { title: "Reviews", description: "What Board Peeps thinks of the games we play." };
export const dynamic = "force-dynamic";

export default async function ReviewsPage() {
  const reviewed = (await getProducts()).filter((p) => p.review);
  return (
    <div className="mx-auto max-w-[980px] px-4 py-10">
      <h1 className="font-display text-[38px] leading-tight font-extrabold sm:text-[48px]">Reviews</h1>
      {reviewed.length === 0 && <p className="mt-6 font-bold">No reviews yet. The first one is on its way.</p>}
      <div className="mt-8 space-y-12">
        {reviewed.map((p) => (
          <article key={p.id} className="grid items-start gap-5 sm:grid-cols-[220px_1fr] sm:gap-9">
            <Link href={`/shop/${p.slug}`} tabIndex={-1} aria-hidden="true" className="block max-w-[180px] sm:max-w-none">
              <GameBox {...p} sizes="220px" />
            </Link>
            <div>
              <h2 className="font-display text-[28px] leading-tight font-bold">
                <Link href={`/shop/${p.slug}`} className="hover:text-blue">
                  {p.title}
                </Link>
              </h2>
              <p className="text-ink-soft mt-1 text-[15px] font-semibold">{facts(p)}</p>
              {p.verdict && <p className="mt-3 text-[20px] leading-snug font-bold">“{p.verdict}”</p>}
              <div className="mt-4 flex flex-wrap gap-x-9 gap-y-4">
                {p.complexityScore && <Score label="Complexity" value={p.complexityScore} />}
                {p.cinemaScore && <Score label="Absolute cinema" value={p.cinemaScore} />}
              </div>
              <Link
                href={`/shop/${p.slug}`}
                className="text-blue-dark mt-4 inline-block font-black underline underline-offset-4"
              >
                Read our take<span className="sr-only"> on {p.title}</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
