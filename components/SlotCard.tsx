"use client";

import type { SlotWithAvailability } from "@/lib/slots";
import { slotTableLabel, slotWindowLabel } from "@/lib/slots";
import { useCart } from "@/lib/cart-context";
import { GmBadge, HeavyBadge } from "@/components/badges";
import { Stepper } from "@/components/Stepper";

export function SlotCard({ slot }: { slot: SlotWithAvailability }) {
  const { items, setHeadcount } = useCart();
  const cartItem = items.find((i) => i.slotId === slot.id);
  const qty = cartItem?.headcount ?? 0;
  const selected = qty > 0;

  const asCartSlot = {
    slotId: slot.id,
    day: slot.day,
    tableLabel: slotTableLabel(slot),
    gm: slot.gm,
    window: slotWindowLabel(slot),
    pricePerPersonRM: slot.pricePerPersonRM,
    isHeavy: slot.isHeavy,
    minPlayers: slot.minPlayers,
    maxPlayers: slot.maxPlayers,
    remaining: slot.remaining,
  };

  if (slot.isFull) {
    return (
      <div className="bg-grey-bg flex min-h-[104px] flex-col justify-between rounded-2xl border-2 border-[#E2E6E9] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[#9AA5AD] text-sm font-extrabold">{slotTableLabel(slot)}</span>
        </div>
        <p className="text-[#9AA5AD] text-xs font-bold">Fully booked — sorry!</p>
      </div>
    );
  }

  const lowSeats = !selected && slot.remaining <= 2;

  const handleCardClick = () => {
    if (selected) return;
    setHeadcount(asCartSlot, 1);
  };

  if (slot.isHeavy) {
    return (
      <div
        onClick={handleCardClick}
        className={`flex min-h-[104px] flex-col justify-between gap-2 rounded-2xl border-2 p-3 transition-colors ${
          selected
            ? "border-blue bg-blue-tint shadow-[0_3px_10px_rgba(8,135,198,0.18)]"
            : "border-orange bg-cream cursor-pointer hover:border-blue"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <HeavyBadge />
          <span className="text-orange font-display text-sm font-extrabold">
            RM {slot.pricePerPersonRM}
            <span className="text-ink-soft ml-1 text-[11px] font-semibold">/ person</span>
          </span>
        </div>
        <p className="font-display text-[16px] font-bold leading-tight">{slot.gameTitle}</p>
        <p className="text-[#B07206] text-[10.5px] font-bold">
          {slotWindowLabel(slot)} · spans {slot.sessionSpan} sessions
        </p>

        {selected ? (
          <div className="flex items-center justify-between gap-2">
            <Stepper
              value={qty}
              min={1}
              max={slot.remaining}
              onChange={(next) => setHeadcount(asCartSlot, next)}
            />
            <span className="text-blue text-xs font-extrabold">
              ✓ In cart · RM {qty * slot.pricePerPersonRM}
            </span>
          </div>
        ) : (
          <p className="text-[#B07206] text-xs font-extrabold">
            Max {slot.maxPlayers} · {slot.remaining} left
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={handleCardClick}
      className={`flex min-h-[104px] flex-col justify-between gap-2 rounded-2xl border-2 p-3 transition-colors ${
        selected
          ? "border-blue bg-blue-tint shadow-[0_3px_10px_rgba(8,135,198,0.18)]"
          : "border-border cursor-pointer bg-white shadow-[0_2px_8px_rgba(8,135,198,0.06)] hover:border-blue"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-[14px] font-extrabold">Table {slot.tableNumber}</span>
        <GmBadge gm={slot.gm} />
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-orange font-display text-sm font-extrabold">
          RM {slot.pricePerPersonRM}
        </span>
        <span className="text-ink-soft text-[11px] font-semibold">/ person</span>
      </div>

      {selected ? (
        <div className="flex flex-col gap-1">
          <Stepper
            value={qty}
            min={1}
            max={slot.remaining}
            onChange={(next) => setHeadcount(asCartSlot, next)}
          />
          <span className="text-blue text-xs font-extrabold">
            ✓ In cart · RM {qty * slot.pricePerPersonRM}
          </span>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2">
          <span className={`text-xs font-bold ${lowSeats ? "text-orange font-extrabold" : "text-ink-soft"}`}>
            {lowSeats ? `Only ${slot.remaining} left!` : `${slot.remaining} seats left`}
          </span>
          <span className="border-blue-outline text-blue rounded-full border px-2 py-0.5 text-[11px] font-bold">
            + Add
          </span>
        </div>
      )}
    </div>
  );
}
