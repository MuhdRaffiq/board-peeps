import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { gameSchema } from "@/lib/game-schema";

export async function GET() {
  const games = await prisma.game.findMany({ orderBy: [{ complexity: "asc" }, { title: "asc" }] });
  return NextResponse.json(games);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = gameSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid game data.", details: parsed.error.flatten() }, { status: 400 });
  }
  const game = await prisma.game.create({ data: parsed.data });
  return NextResponse.json(game, { status: 201 });
}
