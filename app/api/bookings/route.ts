import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getConfirmedHeadcountBySlot } from "@/lib/get-slots";
import { todayInMalaysia } from "@/lib/slots";

const bookingSchema = z.object({
  customerName: z.string().trim().min(1).max(120),
  customerPhone: z.string().trim().min(1).max(40),
  customerNote: z.string().trim().max(500).optional(),
  photoConsent: z.boolean().default(false),
  items: z
    .array(
      z.object({
        slotId: z.string().min(1),
        headcount: z.number().int().min(1).max(20),
      })
    )
    .min(1),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid booking request." }, { status: 400 });
  }
  const { customerName, customerPhone, customerNote, photoConsent, items } = parsed.data;

  const slotIds = items.map((i) => i.slotId);
  const slots = await prisma.slot.findMany({ where: { id: { in: slotIds } } });
  const slotById = new Map(slots.map((s) => [s.id, s]));

  if (slots.length !== slotIds.length) {
    return NextResponse.json({ error: "One of the selected slots no longer exists." }, { status: 400 });
  }

  const confirmedHeadcountBySlot = await getConfirmedHeadcountBySlot();

  for (const item of items) {
    const slot = slotById.get(item.slotId)!;
    if (slot.day < todayInMalaysia()) {
      return NextResponse.json({ error: "That event has already finished." }, { status: 409 });
    }
    if (!slot.isActive) {
      return NextResponse.json({ error: `${slot.gameTitle ?? `Table ${slot.tableNumber}`} is no longer available.` }, { status: 409 });
    }
    const remaining = slot.maxPlayers - (confirmedHeadcountBySlot.get(slot.id) ?? 0);
    if (item.headcount > remaining) {
      return NextResponse.json(
        { error: `Only ${Math.max(remaining, 0)} seat(s) left for that slot — please adjust your headcount.` },
        { status: 409 }
      );
    }
  }

  const totalPriceRM = items.reduce((sum, item) => {
    const slot = slotById.get(item.slotId)!;
    return sum + slot.pricePerPersonRM * item.headcount;
  }, 0);

  const booking = await prisma.booking.create({
    data: {
      customerName,
      customerPhone,
      customerNote: customerNote || null,
      photoConsent,
      totalPriceRM,
      items: {
        create: items.map((item) => {
          const slot = slotById.get(item.slotId)!;
          return {
            slotId: item.slotId,
            headcount: item.headcount,
            lineTotalRM: slot.pricePerPersonRM * item.headcount,
          };
        }),
      },
    },
  });

  return NextResponse.json({ id: booking.id }, { status: 201 });
}
