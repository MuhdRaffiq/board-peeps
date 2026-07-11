import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { slotTableLabel } from "@/lib/slots";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const force = body?.force === true;

  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { items: { include: { slot: true } } },
  });
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  if (booking.status !== "PENDING") {
    return NextResponse.json({ error: "This booking has already been decided." }, { status: 409 });
  }

  const slotIds = booking.items.map((i) => i.slotId);
  const confirmedElsewhere = await prisma.bookingItem.findMany({
    where: { slotId: { in: slotIds }, booking: { status: "CONFIRMED" } },
    select: { slotId: true, headcount: true },
  });
  const confirmedBySlot = new Map<string, number>();
  for (const item of confirmedElsewhere) {
    confirmedBySlot.set(item.slotId, (confirmedBySlot.get(item.slotId) ?? 0) + item.headcount);
  }

  const overages = booking.items
    .map((item) => {
      const alreadyConfirmed = confirmedBySlot.get(item.slotId) ?? 0;
      const afterConfirm = alreadyConfirmed + item.headcount;
      const over = afterConfirm - item.slot.maxPlayers;
      return { item, alreadyConfirmed, afterConfirm, over };
    })
    .filter((o) => o.over > 0);

  if (overages.length > 0 && !force) {
    return NextResponse.json(
      {
        error: "Would exceed capacity.",
        warning: true,
        overages: overages.map((o) => ({
          slotLabel: slotTableLabel(o.item.slot),
          maxPlayers: o.item.slot.maxPlayers,
          alreadyConfirmed: o.alreadyConfirmed,
          requestedHeadcount: o.item.headcount,
          afterConfirm: o.afterConfirm,
        })),
      },
      { status: 409 }
    );
  }

  await prisma.booking.update({ where: { id }, data: { status: "CONFIRMED" } });
  return NextResponse.json({ ok: true });
}
