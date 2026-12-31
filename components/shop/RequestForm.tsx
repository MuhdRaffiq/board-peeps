"use client";

import { useState } from "react";
import type { Availability } from "@prisma/client";
import { track } from "@/lib/track";

const field =
  "mt-1.5 w-full rounded-[14px] border-2 border-[#c6d2da] bg-white px-3.5 py-3 text-[16px] font-bold focus:border-blue";

export function RequestForm({
  productId,
  title,
  availability,
}: {
  productId: string;
  title: string;
  availability: Availability;
}) {
  const buying = availability === "AVAILABLE";
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<{ reference: string; whatsappUrl: string } | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, ...Object.fromEntries(form) }),
      });
      const data = await res.json();
      if (!res.ok) setError(data.error ?? "That didn't go through. Please try again.");
      else setDone(data);
    } catch {
      setError("That didn't go through. Check your connection and try again.");
    }
    setSending(false);
  }

  if (done) {
    return (
      <div role="status" className="animate-rise">
        <h2 className="font-display text-[26px] leading-tight font-bold">
          {buying ? "One last step" : "You're on the list"}
        </h2>
        <p className="mt-2 font-semibold">
          {buying && "Send us your request on WhatsApp so we can start. "}
          Your reference is <strong className="font-black">{done.reference}</strong>.{" "}
          {buying
            ? "We'll check stock and reply with the final price and delivery date. You pay nothing until then."
            : `Send it to us on WhatsApp so we can message you when ${title} is in stock. Nothing is charged.`}
        </p>
        <a
          href={done.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-hard bg-whatsapp mt-5 inline-block rounded-full px-6 py-3.5 text-[16px] font-extrabold text-[#04331a]"
          style={{ "--btn-shadow-color": "var(--color-whatsapp-dark)" } as React.CSSProperties}
        >
          Send on WhatsApp
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} onFocus={() => track("request_open", productId)}>
      <h2 className="font-display text-[26px] leading-tight font-bold">
        {buying ? "Request to buy" : "Tell me when it's in stock"}
      </h2>
      <p className="mt-2 font-semibold">
        {buying
          ? "We check that our supplier has it, then send you the final price and delivery date. You pay only after that."
          : "Leave your number and we'll message you once we can get a copy. No payment, no commitment."}
      </p>

      {error && (
        <p role="alert" className="bg-cream-warn mt-4 rounded-[14px] px-4 py-3 font-bold text-[#7a4d00]">
          {error}
        </p>
      )}

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="block font-extrabold">
          Your name
          <input name="customerName" required maxLength={120} autoComplete="name" className={field} />
        </label>
        <label className="block font-extrabold">
          WhatsApp number
          <input
            name="customerPhone"
            type="tel"
            required
            minLength={8}
            maxLength={40}
            autoComplete="tel"
            placeholder="012-345 6789"
            className={field}
          />
        </label>
        <label className="block font-extrabold sm:col-span-2">
          Delivery area
          <input name="deliveryArea" required maxLength={160} placeholder="Town and state" className={field} />
        </label>
        <label className="block font-extrabold sm:col-span-2">
          Anything we should know? (optional)
          <textarea name="customerNote" rows={2} maxLength={500} className={field} />
        </label>
        <label className="absolute -left-[9999px]" aria-hidden="true">
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <button
        disabled={sending}
        className="btn-hard bg-orange mt-5 w-full rounded-full px-6 py-3.5 text-[17px] font-black text-[#2b1a00] disabled:opacity-60 sm:w-auto"
        style={{ "--btn-shadow-color": "var(--color-orange-dark)" } as React.CSSProperties}
      >
        {sending ? "Saving…" : buying ? "Send request" : "Notify me"}
      </button>
      <p className="text-ink-soft mt-4 text-[14px] font-semibold">
        We use these details only to handle this request.
      </p>
    </form>
  );
}
