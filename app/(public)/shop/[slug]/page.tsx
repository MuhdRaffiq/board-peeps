import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/get-products";
import { canSeePreview } from "@/lib/preview-access";
import { DELIVERY_COST, DELIVERY_TIME, RULES_LESSON, lines } from "@/lib/shop";
import { GameBox } from "@/components/shop/GameBox";
import { AvailabilityTag, Score } from "@/components/shop/bits";
import { RequestForm } from "@/components/shop/RequestForm";
import { Tracker } from "@/components/shop/Tracker";

export const dynamic = "force-dynamic";

const BUYING_FACTS = [
  ["Delivery cost", DELIVERY_COST],
  ["Delivery time", DELIVERY_TIME],
  ["Refunds", "If it sells out after you've paid, you get a full refund."],
  ["Damaged or missing parts", "Tell us within 3 days, with photos, and we'll sort out a replacement."],
];

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return {};
  const description = product.verdict ?? `${product.title} at Board Peeps.`;
  return {
    title: product.title,
    description,
    openGraph: {
      title: `${product.title} | Board Peeps`,
      description,
      images: [product.imageUrl ?? "/logo.png"],
    },
  };
}

export default async function GamePage({ params }: Props) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();
  const showPreview = product.hasPreview && (await canSeePreview());
  const buying = product.availability === "AVAILABLE";
  const goodFor = lines(product.goodFor);
  const skipIf = lines(product.skipIf);
  const facts = [
    ["Weight", product.complexity],
    ["Players", product.players],
    ["Play time", product.playTime],
  ].filter((f): f is [string, string] => Boolean(f[1]));

  return (
    <>
      <Tracker type="game_view" once={product.id} />
      <div className="bg-white">
        <div className="mx-auto grid max-w-[1200px] gap-8 px-4 pt-6 pb-12 bp:grid-cols-[5fr_6fr] bp:gap-14 bp:pt-10">
          <div className="mx-auto w-full max-w-[440px] pr-1.5 bp:max-w-none">
            <GameBox
              {...product}
              sizes="(min-width: 900px) 520px, 92vw"
              priority
              dimmed={product.availability === "OUT_OF_STOCK"}
            />
          </div>
          <div className="self-center">
            <AvailabilityTag availability={product.availability} />
            <h1 className="font-display mt-3 text-[36px] leading-[1.04] font-extrabold text-balance sm:text-[50px]">
              {product.title}
            </h1>
            {product.verdict && (
              <p className="mt-3 text-[20px] leading-snug font-bold sm:text-[22px]">“{product.verdict}”</p>
            )}
            {facts.length > 0 && (
              <dl className="mt-6 flex flex-wrap gap-x-9 gap-y-4">
                {facts.map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-ink-soft text-[14px] font-bold">{k}</dt>
                    <dd className="text-[18px] font-black">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {product.priceRM != null && product.availability !== "COMING_SOON" && (
              <p className="mt-6">
                <span className="font-display text-[34px] leading-none font-extrabold">RM{product.priceRM}</span>
                <span className="text-ink-soft ml-2 text-[15px] font-bold">
                  {buying ? "estimate, before delivery" : "last price we saw"}
                </span>
              </p>
            )}
            {buying && (
              <div className="bg-blue-tint mt-5 max-w-[46ch] rounded-[14px] px-4 py-3">
                <p className="font-black">Free rules lesson</p>
                <p className="font-semibold">{RULES_LESSON}</p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="#request"
                className="btn-hard bg-orange rounded-full px-7 py-3.5 text-[17px] font-black text-[#2b1a00]"
                style={{ "--btn-shadow-color": "var(--color-orange-dark)" } as React.CSSProperties}
              >
                {buying ? "Request to buy" : "Tell me when it's in stock"}
              </a>
              {showPreview && (
                <Link
                  href="/play"
                  className="border-blue-dark text-blue-dark hover:bg-blue-dark rounded-full border-2 px-7 py-3 text-[17px] font-black hover:text-white"
                >
                  Play a turn
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1200px] gap-12 px-4 py-14 bp:grid-cols-[6fr_5fr] bp:gap-16">
        <section>
          <h2 className="font-display text-[30px] leading-tight font-bold">Our take</h2>
          {product.review ? (
            <div className="mt-4 max-w-[62ch] space-y-4 text-[18px] leading-relaxed font-semibold">
              {product.review.split(/\n\s*\n/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-[18px] font-semibold">We haven&apos;t reviewed this one yet. It&apos;s on our list.</p>
          )}
          {(product.complexityScore || product.cinemaScore) && (
            <div className="mt-7 flex flex-wrap gap-x-10 gap-y-5">
              {product.complexityScore && <Score label="Complexity" value={product.complexityScore} />}
              {product.cinemaScore && <Score label="Absolute cinema" value={product.cinemaScore} />}
            </div>
          )}
          {(goodFor.length > 0 || skipIf.length > 0) && (
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              {[
                ["You'll love it if you like", goodFor],
                ["Skip it if", skipIf],
              ].map(([heading, items]) =>
                items.length > 0 ? (
                  <div key={heading as string}>
                    <h3 className="text-[17px] font-black">{heading}</h3>
                    <ul className="marker:text-orange mt-2 list-disc space-y-1.5 pl-5 text-[16px] font-semibold">
                      {(items as string[]).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null
              )}
            </div>
          )}
          {product.instagramUrl && (
            <a
              href={product.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-dark mt-7 inline-block text-[17px] font-black underline underline-offset-4"
            >
              See our Instagram post
            </a>
          )}
        </section>
        <div className="self-start">
          <section id="request" className="bg-blue-tint relative scroll-mt-24 overflow-hidden rounded-[22px] p-5 sm:p-8">
            <RequestForm productId={product.id} title={product.title} availability={product.availability} />
          </section>
          {buying && (
            <section className="mt-8 px-5 sm:px-8">
              <h2 className="font-display text-[22px] leading-tight font-bold">Delivery and refunds</h2>
              <dl className="mt-3 space-y-3.5 text-[16px]">
                {BUYING_FACTS.map(([k, v]) => (
                  <div key={k}>
                    <dt className="font-black">{k}</dt>
                    <dd className="font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <Link href="/how-it-works" className="text-blue-dark mt-4 inline-block font-black underline underline-offset-4">
                How buying works
              </Link>
            </section>
          )}
        </div>
      </div>
    </>
  );
}
