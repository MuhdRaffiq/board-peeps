// Payment seam (see README "Payment" section). Booking/slot code only ever
// talks to this interface, never to WhatsApp or any future gateway
// directly — swapping in ToyyibPayProvider etc. later means adding a file
// here and changing one line in `getPaymentProvider()`, nothing in
// app/api/bookings or the booking UI.

export interface BookingItemSummary {
  slotLabel: string;
  headcount: number;
  lineTotalRM: number;
}

export interface BookingSummary {
  reference: string;
  customerName: string;
  totalPriceRM: number;
  items: BookingItemSummary[];
  photoConsent: boolean;
}

export interface PaymentProvider {
  /** URL (or deep link) the booker is sent to in order to secure/pay for their booking. */
  getSecureBookingUrl(summary: BookingSummary): string;
  /** Short instructions shown to the booker about how payment/confirmation works. */
  readonly instructions: string;
}
