import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { EVENT_TYPES } from "@/lib/track";

const schema = z.object({ type: z.enum(EVENT_TYPES) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  await prisma.siteEvent.create({ data: parsed.data });
  return new Response(null, { status: 204 });
}
