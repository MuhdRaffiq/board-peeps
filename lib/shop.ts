import type { Availability, ShopRequestStatus } from "@prisma/client";

// Client-safe shop helpers (types only from Prisma, no database access).

export const AVAILABILITY_LABEL: Record<Availability, string> = {
  AVAILABLE: "Available on request",
  OUT_OF_STOCK: "Out of stock",
  COMING_SOON: "Coming soon",
};

export const REQUEST_STATUSES: ShopRequestStatus[] = [
  "NEW",
  "QUOTED",
  "PAID",
  "ORDERED",
  "DELIVERED",
  "WAITING",
  "CANCELLED",
];

export const REQUEST_STATUS_LABEL: Record<ShopRequestStatus, string> = {
  NEW: "New",
  QUOTED: "Quoted",
  PAID: "Paid",
  ORDERED: "Ordered",
  DELIVERED: "Delivered",
  WAITING: "Waiting for stock",
  CANCELLED: "Cancelled",
};

export function requestReference(id: string): string {
  return `BPS-${id.replace(/[^a-zA-Z0-9]/g, "").slice(-5).toUpperCase()}`;
}

export function lines(value: string | null | undefined): string[] {
  return (value ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

export function requestWhatsAppUrl(input: {
  number: string;
  reference: string;
  title: string;
  availability: Availability;
  customerName: string;
  deliveryArea: string;
}): string {
  const opener =
    input.availability === "AVAILABLE"
      ? `Hi Board Peeps! I'd like to buy ${input.title}.`
      : `Hi Board Peeps! Please tell me when ${input.title} is in stock.`;
  const text = [
    opener,
    `Reference: ${input.reference}`,
    `Name: ${input.customerName}`,
    `Delivery area: ${input.deliveryArea}`,
  ].join("\n");
  return `https://wa.me/${input.number}?text=${encodeURIComponent(text)}`;
}

// Shown beside the request form and on "How it works". Estimates based on our
// suppliers' published shipping terms; the confirmed quote always wins.
export const DELIVERY_COST =
  "Usually free in West Malaysia. Sabah and Sarawak may cost extra. We tell you the exact amount before you pay.";
// What buyers get here that they don't get from the supplier.
export const RULES_LESSON =
  "When your game arrives, message us and we'll teach you the rules over WhatsApp. It's free with every game you buy from us.";
export const DELIVERY_TIME = "Usually within a week of paying. We give you an estimated date with the final price.";
