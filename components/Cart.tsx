"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/cart-context";
import { CartLineItem } from "@/components/CartLineItem";

export function Cart() {
  const { items, totalRM, totalPeeps } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (items.length === 0) return null;

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="bp:block sticky top-24 hidden h-max w-[300px] shrink-0 rounded-[20px] border border-border bg-white p-4 shadow-[0_2px_8px_rgba(8,135,198,0.06)]">
        <h2 className="font-display mb-1 text-lg font-bold">Your cart</h2>
        <div className="max-h-[360px] overflow-y-auto">
          {items.map((item) => (
            <CartLineItem key={item.slotId} item={item} />
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[15px] font-black">Total</span>
          <span className="font-display text-orange text-[23px] font-bold">RM {totalRM}</span>
        </div>
        <Link
          href="/checkout"
          className="btn-hard bg-blue mt-4 block rounded-full py-3 text-center text-[15px] font-extrabold text-white"
        >
          Grab your seats →
        </Link>
        <p className="text-ink-soft mt-2 text-center text-[11px] font-semibold">
          Nothing to pay online — you&apos;ll confirm over WhatsApp.
        </p>
      </aside>

      {/* Mobile bottom bar */}
      <div className="bp:hidden fixed inset-x-0 bottom-0 z-40">
        {mobileOpen && (
          <div className="max-h-[70vh] overflow-y-auto rounded-t-[22px] border border-border bg-white p-4 shadow-[0_-8px_24px_rgba(26,26,26,0.12)]">
            <div className="bg-border mx-auto mb-3 h-1.5 w-10 rounded-full" />
            {items.map((item) => (
              <CartLineItem key={item.slotId} item={item} size="sm" />
            ))}
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[15px] font-black">Total</span>
              <span className="font-display text-orange text-[23px] font-bold">RM {totalRM}</span>
            </div>
            <Link
              href="/checkout"
              className="btn-hard bg-blue mt-4 block rounded-full py-3 text-center text-[15px] font-extrabold text-white"
            >
              Grab your seats →
            </Link>
          </div>
        )}
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="border-border flex w-full items-center justify-between border-t bg-white px-4 py-3 shadow-[0_-8px_24px_rgba(26,26,26,0.12)]"
        >
          <span className="text-left">
            <span className="font-display text-orange block text-lg font-bold">RM {totalRM}</span>
            <span className="text-ink-soft text-[11px] font-semibold">
              {items.length} slots · {totalPeeps} peeps · tap for details
            </span>
          </span>
          <span className="btn-hard bg-blue rounded-full px-4 py-2 text-sm font-extrabold text-white">
            {mobileOpen ? "Close" : "Grab your seats →"}
          </span>
        </button>
      </div>
    </>
  );
}
