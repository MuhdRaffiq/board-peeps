import type { Slot } from "@prisma/client";

export interface SlotWithAvailability extends Slot {
  confirmedHeadcount: number;
  remaining: number;
  isFull: boolean;
}

export function withAvailability(slot: Slot, confirmedHeadcount: number): SlotWithAvailability {
  const remaining = Math.max(0, slot.maxPlayers - confirmedHeadcount);
  return {
    ...slot,
    confirmedHeadcount,
    remaining,
    isFull: remaining <= 0,
  };
}

export function formatDayLabel(day: string): string {
  const date = new Date(`${day}T00:00:00`);
  return date.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "long" });
}

export function formatDayShort(day: string): string {
  const date = new Date(`${day}T00:00:00`);
  return date.toLocaleDateString("en-US", { day: "numeric", month: "short" });
}

export function slotWindowLabel(slot: Pick<Slot, "startTime" | "endTime">): string {
  return `${slot.startTime} → ${slot.endTime}`;
}

export function slotTableLabel(slot: Pick<Slot, "tableNumber" | "isHeavy" | "gameTitle">): string {
  if (slot.isHeavy && slot.gameTitle) return slot.gameTitle;
  return `Table ${slot.tableNumber}`;
}

export function lineTotal(pricePerPersonRM: number, headcount: number): number {
  return pricePerPersonRM * headcount;
}

/** Today as "YYYY-MM-DD" where the events happen, whatever the server's clock is set to. */
export function todayInMalaysia(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur" }).format(new Date());
}
