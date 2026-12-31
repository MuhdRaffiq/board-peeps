import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requestReference, requestWhatsAppUrl } from "@/lib/shop";

const schema = z.object({
  productId: z.string().min(1).max(60),
  customerName: z.string().trim().min(1).max(120),
  customerPhone: z
    .string()
    .trim()
    .max(40)
    .refine((v) => /^[+\d\s()-]+$/.test(v) && v.replace(/\D/g, "").length >= 8),
  deliveryArea: z.string().trim().min(1).max(160),
  customerNote: z.string().trim().max(500).optional(),
  website: z.string().max(200).optional(), // hidden field — only bots fill it in
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check your name, WhatsApp number and delivery area." },
      { status: 400 }
    );
  }
  const { productId, customerName, customerPhone, deliveryArea, customerNote, website } = parsed.data;
  if (website) return NextResponse.json({ error: "Something went wrong." }, { status: 400 });

  const number = process.env.MY_WHATSAPP_NUMBER;
  if (!number) throw new Error("MY_WHATSAPP_NUMBER env var is not set");

  const product = await prisma.product.findFirst({ where: { id: productId, isPublished: true } });
  if (!product) return NextResponse.json({ error: "That game is no longer listed." }, { status: 404 });

  const saved = await prisma.shopRequest.create({
    data: {
      productId,
      customerName,
      customerPhone,
      deliveryArea,
      customerNote: customerNote || null,
      status: product.availability === "AVAILABLE" ? "NEW" : "WAITING",
    },
  });

  const reference = requestReference(saved.id);
  return NextResponse.json(
    {
      reference,
      whatsappUrl: requestWhatsAppUrl({
        number,
        reference,
        title: product.title,
        availability: product.availability,
        customerName,
        deliveryArea,
      }),
    },
    { status: 201 }
  );
}
