import { prisma } from "@/lib/prisma";

export async function getAdminBookings() {
  return prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    include: { items: { include: { slot: true } } },
  });
}

export async function getRevenueByDay() {
  const confirmed = await prisma.booking.findMany({
    where: { status: "CONFIRMED" },
    include: { items: { include: { slot: true } } },
  });
  const byDay = new Map<string, number>();
  for (const booking of confirmed) {
    // Attribute each item's line total to its own slot day (a booking can span both days).
    for (const item of booking.items) {
      byDay.set(item.slot.day, (byDay.get(item.slot.day) ?? 0) + item.lineTotalRM);
    }
  }
  return byDay;
}
