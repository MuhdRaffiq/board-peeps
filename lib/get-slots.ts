import { prisma } from "@/lib/prisma";
import { withAvailability, type SlotWithAvailability } from "@/lib/slots";

export async function getConfirmedHeadcountBySlot(): Promise<Map<string, number>> {
  const items = await prisma.bookingItem.findMany({
    where: { booking: { status: "CONFIRMED" } },
    select: { slotId: true, headcount: true },
  });
  const map = new Map<string, number>();
  for (const item of items) {
    map.set(item.slotId, (map.get(item.slotId) ?? 0) + item.headcount);
  }
  return map;
}

export async function getAllSlotsWithAvailability(): Promise<SlotWithAvailability[]> {
  const [slots, headcountMap] = await Promise.all([
    prisma.slot.findMany({
      where: { isActive: true },
      orderBy: [{ day: "asc" }, { startSession: "asc" }, { tableNumber: "asc" }],
    }),
    getConfirmedHeadcountBySlot(),
  ]);
  return slots.map((slot) => withAvailability(slot, headcountMap.get(slot.id) ?? 0));
}
