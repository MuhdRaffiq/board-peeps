"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { CartLineItem } from "@/components/CartLineItem";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, totalRM, clear } = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [photoConsent, setPhotoConsent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Give the cart a tick to hydrate from localStorage before deciding to redirect.
    const t = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ready && items.length === 0) router.replace("/events");
  }, [ready, items.length, router]);

  if (items.length === 0) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError("We need your name and WhatsApp number to hold the seats!");
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name.trim(),
          customerPhone: phone.trim(),
          customerNote: note.trim() || undefined,
          photoConsent,
          items: items.map((i) => ({ slotId: i.slotId, headcount: i.headcount })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong — please try again.");
        setSubmitting(false);
        return;
      }
      clear();
      router.push(`/booking/${data.id}`);
    } catch {
      setError("Something went wrong — please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="animate-rise mx-auto max-w-[560px] px-4 py-8">
      <Link href="/events" className="text-ink-soft hover:text-orange mb-4 inline-block text-sm font-bold">
        ← Back
      </Link>
      <h1 className="font-display text-[27px] font-bold">Almost there!</h1>
      <p className="text-ink-soft mt-1 mb-6 text-sm font-semibold">
        Your booking stays <span className="text-orange font-extrabold">pending</span> until we confirm it over WhatsApp.
      </p>

      <div className="mb-6 rounded-2xl border border-border bg-white p-4">
        {items.map((item) => (
          <CartLineItem key={item.slotId} item={item} />
        ))}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[15px] font-black">Total</span>
          <span className="font-display text-orange text-[23px] font-bold">RM {totalRM}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-border bg-white p-4">
        {error && (
          <div className="bg-cream-warn text-orange-text mb-4 rounded-[14px] px-4 py-3 text-sm font-bold">
            {error}
          </div>
        )}

        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-extrabold">Your name</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={`w-full rounded-[14px] border-2 px-[14px] py-[13px] text-[15px] font-bold ${
              !name.trim() && error ? "border-orange" : "border-border"
            }`}
            placeholder="Sarah K"
          />
        </label>

        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-extrabold">WhatsApp number</span>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`w-full rounded-[14px] border-2 px-[14px] py-[13px] text-[15px] font-bold ${
              !phone.trim() && error ? "border-orange" : "border-border"
            }`}
            placeholder="012-345 6789"
          />
          <span className="text-ink-soft mt-1 block text-xs font-semibold">
            So we can reach you to confirm your seats.
          </span>
        </label>

        <label className="mb-4 block">
          <span className="mb-1 block text-sm font-extrabold">Note for the GMs (optional)</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className="border-border w-full rounded-[14px] border-2 px-[14px] py-[13px] text-[15px] font-semibold"
            placeholder="Anything we should know?"
          />
        </label>

        <label className="bg-page mb-5 flex cursor-pointer items-start gap-3 rounded-[14px] p-3">
          <span
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border-2 ${
              photoConsent ? "bg-blue border-blue" : "border-[#C6D2DA] bg-white"
            }`}
          >
            {photoConsent && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M4 12l6 6L20 6" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
          <input
            type="checkbox"
            className="sr-only"
            checked={photoConsent}
            onChange={(e) => setPhotoConsent(e.target.checked)}
          />
          <span>
            <span className="block text-[13px] font-extrabold">📸 Snap away!</span>
            <span className="text-ink-soft block text-xs font-semibold">
              I&apos;m okay with photos of my table being shared on Board Peeps social media. (Optional — no pressure!)
            </span>
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="btn-hard bg-blue w-full rounded-full py-3.5 text-[15px] font-extrabold text-white disabled:opacity-60"
        >
          {submitting ? "Reserving…" : "Reserve my seats"}
        </button>
      </form>
    </div>
  );
}
