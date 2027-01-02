import Link from "next/link";
import { getProducts } from "@/lib/get-products";
import { canSeePreview } from "@/lib/preview-access";
import { GameBox } from "@/components/shop/GameBox";
import { NextList } from "@/components/shop/NextList";
import { ProductCard } from "@/components/shop/ProductCard";
import { AvailabilityTag, Score, facts } from "@/components/shop/bits";

// Games, prices and stock are edited in the admin — never prerender this.
export const dynamic = "force-dynamic";

// Where the two lead boxes sit in the hero.
const HERO = ["top-[2%] left-[2%] z-10 w-[52%] rotate-[-5deg]", "right-[2%] bottom-[3%] z-20 w-[48%] rotate-[7deg]"];

const STEPS = [
  { title: "Request a game", text: "Tell us which game and where you are. Nothing to pay yet." },
  { title: "We check stock", text: "We confirm our supplier has it and send you the final price." },
  { title: "Pay, then play", text: "Once you pay, we order it in. When it arrives, we teach you the rules over WhatsApp." },
];

export default async function HomePage() {
  const [products, preview] = await Promise.all([getProducts(), canSeePreview()]);
  const available = products.filter((p) => p.availability === "AVAILABLE");
  const reviewed = products.filter((p) => p.review && p.availability === "OUT_OF_STOCK");
  const next = products.filter((p) => p.availability === "COMING_SOON");
  // Lead with games people can buy; fall back to the top of the list if too few are.
  const shelf = (available.length >= 2 ? available : products).slice(0, 2);
  // Give the reviewed games room, then show a few more, real box photos first.
  const featured = available.filter((p) => p.review);
  const more = available.filter((p) => !p.review).sort((a, b) => Number(!a.imageUrl) - Number(!b.imageUrl));
  const playable = preview ? products.find((p) => p.hasPreview) : undefined;

  return (
    <>
      <section className="bg-blue-dark overflow-hidden text-white">
        <div className="mx-auto grid max-w-[1200px] items-center gap-8 px-4 py-12 bp:grid-cols-[1.05fr_1fr] bp:py-20">
          <div>
            <h1 className="font-display text-[42px] leading-[1.02] font-extrabold text-balance sm:text-[60px]">
              Heavy board games, from people who play them
            </h1>
            <p className="mt-4 max-w-[44ch] text-[18px] font-semibold">
              Read our honest take, then ask us to get the game for you. You pay only once we know it&apos;s in stock.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/shop"
                className="btn-hard bg-orange rounded-full px-7 py-3.5 text-[17px] font-black text-[#2b1a00]"
                style={{ "--btn-shadow-color": "#8f5a00" } as React.CSSProperties}
              >
                Browse the shop
              </Link>
              {playable && (
                <Link
                  href="/play"
                  className="rounded-full border-2 border-white px-7 py-3 text-[17px] font-black hover:bg-white hover:text-blue-dark"
                >
                  Play a turn
                </Link>
              )}
            </div>
          </div>
          {shelf.length === 2 && (
            <div className="relative mx-auto aspect-[5/4] w-full max-w-[520px]">
              {shelf.map((p, i) => (
                <Link
                  key={p.id}
                  href={`/shop/${p.slug}`}
                  aria-label={p.title}
                  className={`absolute block transition-transform duration-200 hover:-translate-y-2 ${
                    HERO[i]
                  }`}
                >
                  <GameBox {...p} sizes="(min-width: 900px) 270px, 50vw" priority />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {available.length > 0 && (
        <section className="bg-white">
          <div className="mx-auto max-w-[1200px] px-4 py-14">
            <h2 className="font-display text-[32px] leading-tight font-bold">We can get these for you now</h2>
            {featured.length > 0 && (
              <div className="mt-8 grid gap-x-12 gap-y-12 bp:grid-cols-2">
                {featured.map((p) => (
                  <article key={p.id} className="grid grid-cols-[2fr_3fr] items-center gap-5 sm:gap-7">
                    <Link href={`/shop/${p.slug}`} tabIndex={-1} aria-hidden="true">
                      <GameBox {...p} sizes="(min-width: 900px) 220px, 38vw" />
                    </Link>
                    <div>
                      <h3 className="font-display text-[22px] leading-tight font-bold sm:text-[26px]">{p.title}</h3>
                      <p className="text-ink-soft mt-1 text-[14px] font-semibold">{facts(p)}</p>
                      {p.verdict && <p className="mt-3 text-[17px] leading-snug font-bold">“{p.verdict}”</p>}
                      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
                        {p.priceRM != null && <span className="text-[22px] font-black">RM{p.priceRM}</span>}
                        <Link
                          href={`/shop/${p.slug}`}
                          className="btn-hard bg-blue-dark rounded-full px-5 py-2.5 font-extrabold text-white"
                          style={{ "--btn-shadow-color": "#04436a" } as React.CSSProperties}
                        >
                          See the game
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
            {more.length > 0 && (
              <div className="mt-12 grid grid-cols-2 gap-x-5 gap-y-9 bp:grid-cols-4 bp:gap-x-8">
                {more.slice(0, 4).map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
            <Link href="/shop" className="text-blue-dark mt-10 inline-block text-[17px] font-black underline underline-offset-4">
              See the whole shop
            </Link>
          </div>
        </section>
      )}

      {playable && (
        <section className="bg-[#07314a] text-white">
          <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-4 py-12 bp:flex-row bp:items-center">
            <div>
              <h2 className="font-display text-[32px] leading-tight font-bold">Try one turn of {playable.title}</h2>
              <p className="mt-2 max-w-[56ch] text-[17px] font-semibold">
                Roll the dice, pick a spot in the sea and see what bites. It takes a few minutes, and we guide you
                through it.
              </p>
            </div>
            <Link
              href="/play"
              className="btn-hard bg-orange shrink-0 rounded-full px-7 py-3.5 text-[17px] font-black text-[#2b1a00]"
              style={{ "--btn-shadow-color": "#8f5a00" } as React.CSSProperties}
            >
              Go fishing
            </Link>
          </div>
        </section>
      )}

      {reviewed.length > 0 && (
        <section>
          <div className="mx-auto max-w-[1200px] px-4 py-14">
            <h2 className="font-display text-[32px] leading-tight font-bold">Reviewed, waiting for stock</h2>
            <div className="mt-8 grid gap-10 bp:grid-cols-2">
              {reviewed.map((p) => (
                <article key={p.id} className="grid grid-cols-[2fr_3fr] items-start gap-5 sm:gap-7">
                  <Link href={`/shop/${p.slug}`} tabIndex={-1} aria-hidden="true">
                    <GameBox {...p} sizes="(min-width: 900px) 220px, 38vw" dimmed />
                  </Link>
                  <div>
                    <AvailabilityTag availability={p.availability} />
                    <h3 className="font-display mt-2 text-[22px] leading-tight font-bold sm:text-[26px]">
                      <Link href={`/shop/${p.slug}`} className="hover:text-blue">
                        {p.title}
                      </Link>
                    </h3>
                    {p.verdict && <p className="mt-2 text-[17px] leading-snug font-bold">“{p.verdict}”</p>}
                    <div className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
                      {p.complexityScore && <Score label="Complexity" value={p.complexityScore} />}
                      {p.cinemaScore && <Score label="Absolute cinema" value={p.cinemaScore} />}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="bg-orange text-[#2b1a00]">
        <div className="mx-auto max-w-[1200px] px-4 py-14">
          <h2 className="font-display text-[32px] leading-tight font-bold">How buying works</h2>
          <ol className="mt-6 grid gap-8 sm:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.title}>
                <h3 className="font-display text-[22px] font-bold">{s.title}</h3>
                <p className="mt-1 text-[16px] font-bold">{s.text}</p>
              </li>
            ))}
          </ol>
          <Link href="/how-it-works" className="mt-6 inline-block font-black underline underline-offset-4">
            Delivery, refunds and damaged games
          </Link>
        </div>
      </section>

      {next.length > 0 && (
        <section className="bg-white">
          <div className="mx-auto max-w-[1200px] px-4 py-14">
            <h2 className="font-display text-[32px] leading-tight font-bold">Next on our table</h2>
            <NextList products={next} />
          </div>
        </section>
      )}
    </>
  );
}
