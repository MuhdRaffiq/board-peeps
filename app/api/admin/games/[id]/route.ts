import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gameSchema } from "@/lib/game-schema";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const body = await request.json().catch(() => null);
  const parsed = gameSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid game data.", details: parsed.error.flatten() }, { status: 400 });
  }
  const game = await prisma.game.update({ where: { id }, data: parsed.data });
  return NextResponse.json(game);
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await prisma.game.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
