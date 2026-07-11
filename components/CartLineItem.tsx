"use client";

import { useCart, type CartItem } from "@/lib/cart-context";
import { Stepper } from "@/components/Stepper";

export function CartLineItem({ item, size = "md" }: { item: CartItem; size?: "sm" | "md" }) {
  const { setHeadcount, removeItem } = useCart();
  const subtotal = item.pricePerPersonRM * item.headcount;

  return (
    <div className="border-border border-b py-3 last:border-b-0">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[13px] font-extrabold">{item.tableLabel}</p>
          <p className="text-ink-soft text-[11.5px] font-semibold">
            {item.headcount} peeps × RM {item.pricePerPersonRM} · GM {item.gm}
          </p>
        </div>
        <button
          type="button"
          aria-label="Remove"
          onClick={() => removeItem(item.slotId)}
          className="text-ink-soft hover:text-orange text-sm font-bold"
        >
          ✕
        </button>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <Stepper
          value={item.headcount}
          min={1}
          max={item.remaining}
          size={size}
          onChange={(next) => setHeadcount(item, next)}
        />
        <span className="text-orange text-sm font-extrabold">RM {subtotal}</span>
      </div>
    </div>
  );
}
