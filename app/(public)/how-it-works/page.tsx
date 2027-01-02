import Link from "next/link";
import { DELIVERY_COST, DELIVERY_TIME, RULES_LESSON } from "@/lib/shop";

export const metadata = {
  title: "How it works",
  description: "How ordering, delivery, refunds and damaged games work at Board Peeps.",
};

const SECTIONS = [
  {
    title: "We order games in for you",
    text: "We don't keep a warehouse. When you request a game, we check whether our suppliers in Malaysia have it.",
  },
  {
    title: "You pay after we confirm",
    text: "We reply on WhatsApp within 1 working day with the final price, delivery cost and an estimated delivery date. That quote holds for 24 hours. The price on a game page is an estimate until then.",
  },
  {
    title: "Delivery",
    text: `${DELIVERY_COST} ${DELIVERY_TIME}`,
  },
  {
    title: "Free rules lesson",
    text: RULES_LESSON,
  },
  {
    title: "If it sells out",
    text: "If our supplier runs out after you've paid, you get a full refund. If it's already out of stock, we can message you when it's back, and nothing is charged.",
  },
  {
    title: "Damaged or missing parts",
    text: "Check the box when it arrives and tell us within 3 days, with photos. We'll sort out a replacement with the supplier.",
  },
  {
    title: "Your details",
    text: "We use your name, number and delivery area only to handle your request.",
  },
];

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-[760px] px-4 py-10">
      <h1 className="font-display text-[38px] leading-tight font-extrabold sm:text-[48px]">How it works</h1>
      <div className="mt-8 space-y-8">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="font-display text-[24px] font-bold">{s.title}</h2>
            <p className="mt-1.5 max-w-[62ch] text-[17px] leading-relaxed font-semibold">{s.text}</p>
          </section>
        ))}
      </div>
      <Link
        href="/shop"
        className="btn-hard bg-orange mt-10 inline-block rounded-full px-7 py-3.5 text-[17px] font-black text-[#2b1a00]"
        style={{ "--btn-shadow-color": "var(--color-orange-dark)" } as React.CSSProperties}
      >
        Browse the shop
      </Link>
    </div>
  );
}
