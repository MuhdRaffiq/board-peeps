import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

const money = z.number().int().min(0).max(20000).nullable();
const schema = z
  .object({
    status: z.enum(["NEW", "QUOTED", "PAID", "ORDERED", "DELIVERED", "WAITING", "CANCELLED"]),
    supplier: z.string().trim().max(80).nullable(),
    costRM: money,
    soldRM: money,
  })
  .partial();

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid change." }, { status: 400 });
  try {
    await prisma.shopRequest.update({ where: { id }, data: parsed.data });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2025") {
      return NextResponse.json({ error: "Request not found." }, { status: 404 });
    }
    throw e;
  }
  return NextResponse.json({ ok: true });
}
