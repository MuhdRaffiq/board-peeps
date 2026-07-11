"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import type { SlotWithAvailability } from "@/lib/slots";
import { formatDayLabel, slotWindowLabel } from "@/lib/slots";
import { SlotCard } from "@/components/SlotCard";
import { HeavyContinuationCard } from "@/components/HeavyContinuationCard";
import { Cart } from "@/components/Cart";
import { DieIcon } from "@/components/DieIcon";

const SESSIONS = [1, 2, 3, 4, 5, 6];

export function SlotBrowser({ slots, days }: { slots: SlotWithAvailability[]; days: string[] }) {
  const [day, setDay] = useState(days[0]);

  const byDay = useMemo(() => slots.filter((s) => s.day === day), [slots, day]);

  const table4For = (session: number) =>
    byDay.find(
      (s) => s.tableNumber === 4 && session >= s.startSession && session < s.startSession + s.sessionSpan
    );

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <div className="mb-8 text-center">
        <Image
          src="/logo.png"
          alt="Board Peeps"
          width={110}
          height={110}
          className="mx-auto mb-4 h-[110px] w-[110px] object-contain"
          priority
        />
        <h1 className="font-display text-[28px] font-bold sm:text-[30px]">
          Two days. Four tables.
          <br />
          <span className="text-blue">Book your seat.</span>
        </h1>
        <p className="text-ink-soft mt-2 text-sm font-semibold">
          Pick a session, set your headcount, and lock it in over WhatsApp.
        </p>
      </div>

      <div className="bg-blue-tint mx-auto mb-8 flex max-w-[440px] rounded-full p-[5px]">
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

      <div className="flex flex-col gap-8 bp:flex-row bp:items-start">
        <div className="flex-1 space-y-8">
          {SESSIONS.map((session) => {
            const generalSlots = byDay.filter((s) => s.tableNumber !== 4 && s.startSession === session);
            const t4 = table4For(session);
            const window = generalSlots[0] ? slotWindowLabel(generalSlots[0]) : "";

            return (
              <section key={session}>
                <div className="mb-3 flex items-center gap-2">
                  <DieIcon size={16} className="text-blue" />
                  <span className="font-display text-lg font-semibold">{window}</span>
                  <span className="text-ink-soft text-xs font-bold">Session {session}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 bp:grid-cols-4">
                  {generalSlots
                    .sort((a, b) => a.tableNumber - b.tableNumber)
                    .map((slot) => (
                      <SlotCard key={slot.id} slot={slot} />
                    ))}
                  {t4 &&
                    (t4.startSession === session ? (
                      <SlotCard key={t4.id} slot={t4} />
                    ) : (
                      <HeavyContinuationCard
                        key={`${t4.id}-cont-${session}`}
                        gameTitle={t4.gameTitle ?? "Heavy game"}
                        endTime={t4.endTime}
                      />
                    ))}
                </div>
              </section>
            );
          })}
        </div>

        <Cart />
      </div>
    </div>
  );
}
