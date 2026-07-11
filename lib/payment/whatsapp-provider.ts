import type { BookingSummary, PaymentProvider } from "./provider";

export class WhatsAppProvider implements PaymentProvider {
  readonly instructions =
    "Nothing to pay online — send the WhatsApp message to hold your seats. We'll confirm manually.";

  getSecureBookingUrl(summary: BookingSummary): string {
    const number = process.env.MY_WHATSAPP_NUMBER;
    if (!number) throw new Error("MY_WHATSAPP_NUMBER env var is not set");

    const lines = [
      `Hi! Booking request for Board Peeps — ${summary.reference}`,
      `Name: ${summary.customerName}`,
      "",
      ...summary.items.map(
        (item) => `${item.slotLabel} — ${item.headcount} pax — RM${item.lineTotalRM}`
      ),
      "",
      `Total: RM${summary.totalPriceRM}`,
    ];
    if (summary.photoConsent) lines.push("", "📸 Photos for socials: OK!");

    const text = encodeURIComponent(lines.join("\n"));
    return `https://wa.me/${number}?text=${text}`;
  }
}
