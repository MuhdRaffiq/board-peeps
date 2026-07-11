"use client";

import { useMemo, useState } from "react";
import type { AdminSlot } from "@/lib/get-admin-slots";
import { formatDayLabel, slotTableLabel, slotWindowLabel } from "@/lib/slots";
import { HeavyBadge, GmBadge } from "@/components/badges";

const SESSIONS = [1, 2, 3, 4, 5, 6];

function fillColor(confirmed: number, max: number) {
  if (confirmed >= max) return "text-orange";
  if (confirmed > 0) return "text-blue";
  return "text-ink-soft";
}

function SlotCell({ slot }: { slot: AdminSlot }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-3">
      <div className="mb-1 flex items-start justify-between gap-2">
        <div>
          <p className="text-[13px] font-extrabold">{slotTableLabel(slot)}</p>
          {slot.isHeavy && <p className="text-ink-soft text-[10.5px] font-bold">{slotWindowLabel(slot)}</p>}
        </div>
        {slot.isHeavy ? <HeavyBadge /> : <GmBadge gm={slot.gm} />}
      </div>
      <p className={`mb-2 text-xs font-black ${fillColor(slot.confirmedHeadcount, slot.maxPlayers)}`}>
        {slot.confirmedHeadcount}/{slot.maxPlayers} booked
      </p>
      {slot.bookers.length === 0 ? (
        <p className="text-ink-soft text-[11px] font-semibold">No bookings yet</p>
      ) : (
        <ul className="space-y-0.5">
          {slot.bookers.map((b, i) => (
            <li key={i} className="text-[11px] font-bold">
              {b.name} ×{b.headcount}
              {b.status === "PENDING" && <span className="text-orange-text"> (pending)</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AdminSlotGrid({ slots, days }: { slots: AdminSlot[]; days: string[] }) {
  const [day, setDay] = useState(days[0]);
  const byDay = useMemo(() => slots.filter((s) => s.day === day), [slots, day]);

  return (
    <div>
      <div className="bg-blue-tint mb-6 flex max-w-[440px] rounded-full p-[5px]">
        {days.map((d) => (
          <button
            key={d}
            onClick={() => setDay(d)}
            className={`flex-1 rounded-full py-2 text-sm font-extrabold transition-colors ${
              d === day ? "bg-blue text-white shadow-[0_2px_0_#0668A0]" : "text-blue"
            }`}
          >
            {formatDayLabel(d)}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {SESSIONS.map((session) => {
          const rowSlots = byDay.filter((s) => s.startSession === session);
          if (rowSlots.length === 0) return null;
          return (
            <section key={session}>
              <p className="text-ink-soft mb-2 text-xs font-bold">Session {session}</p>
              <div className="grid grid-cols-1 gap-2.5 bp:grid-cols-4">
                {rowSlots
                  .sort((a, b) => a.tableNumber - b.tableNumber)
                  .map((slot) => (
                    <SlotCell key={slot.id} slot={slot} />
                  ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
