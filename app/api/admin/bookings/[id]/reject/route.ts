import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) return NextResponse.json({ error: "Booking not found." }, { status: 404 });
  if (booking.status !== "PENDING") {
    return NextResponse.json({ error: "This booking has already been decided." }, { status: 409 });
  }
  await prisma.booking.update({ where: { id }, data: { status: "REJECTED" } });
  return NextResponse.json({ ok: true });
}
