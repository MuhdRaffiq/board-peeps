import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { productSchema } from "@/lib/product-schema";

// No DELETE: a game with requests must keep its history. Unpublish it instead.
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const parsed = productSchema.partial().safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid game." }, { status: 400 });
  }
  try {
    return NextResponse.json(await prisma.product.update({ where: { id }, data: parsed.data }));
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === "P2002") {
        return NextResponse.json({ error: "Another game already uses that page address." }, { status: 409 });
      }
      if (e.code === "P2025") return NextResponse.json({ error: "Game not found." }, { status: 404 });
    }
    throw e;
  }
}
