import { prisma } from "@/lib/prisma";
import { withAvailability, type SlotWithAvailability } from "@/lib/slots";

export interface SlotBooker {
  name: string;
  headcount: number;
  status: "PENDING" | "CONFIRMED";
}

export interface AdminSlot extends SlotWithAvailability {
  bookers: SlotBooker[];
}

export async function getAdminSlots(): Promise<AdminSlot[]> {
  const [slots, items] = await Promise.all([
    prisma.slot.findMany({
      where: { isActive: true },
      orderBy: [{ day: "asc" }, { startSession: "asc" }, { tableNumber: "asc" }],
    }),
    prisma.bookingItem.findMany({
      where: { booking: { status: { in: ["PENDING", "CONFIRMED"] } } },
      include: { booking: true },
    }),
  ]);

  const bySlot = new Map<string, SlotBooker[]>();
  const confirmedHeadcount = new Map<string, number>();

  for (const item of items) {
    const list = bySlot.get(item.slotId) ?? [];
    list.push({
      name: item.booking.customerName,
      headcount: item.headcount,
      status: item.booking.status as "PENDING" | "CONFIRMED",
    });
    bySlot.set(item.slotId, list);

    if (item.booking.status === "CONFIRMED") {
      confirmedHeadcount.set(item.slotId, (confirmedHeadcount.get(item.slotId) ?? 0) + item.headcount);
    }
  }

  return slots.map((slot) => ({
    ...withAvailability(slot, confirmedHeadcount.get(slot.id) ?? 0),
    bookers: bySlot.get(slot.id) ?? [],
  }));
}
