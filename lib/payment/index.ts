import type { PaymentProvider } from "./provider";
import { WhatsAppProvider } from "./whatsapp-provider";

export type { PaymentProvider, BookingSummary, BookingItemSummary } from "./provider";

// Swap this single line to plug in a gateway later (e.g. new ToyyibPayProvider()).
export function getPaymentProvider(): PaymentProvider {
  return new WhatsAppProvider();
}
