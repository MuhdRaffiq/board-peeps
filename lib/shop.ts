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
