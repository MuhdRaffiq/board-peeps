import Image from "next/image";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { slotTableLabel, slotWindowLabel, formatDayLabel } from "@/lib/slots";
import { bookingReference } from "@/lib/booking-ref";
import { getPaymentProvider } from "@/lib/payment";
import { ClearCartLink } from "@/components/ClearCartLink";

export default async function BookingConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { items: { include: { slot: true } } },
  });
  if (!booking) notFound();

  const reference = bookingReference(booking.id);
  const provider = getPaymentProvider();
  const waUrl = provider.getSecureBookingUrl({
    reference,
    customerName: booking.customerName,
    totalPriceRM: booking.totalPriceRM,
    photoConsent: booking.photoConsent,
    items: booking.items.map((item) => ({
      slotLabel: `${slotTableLabel(item.slot)} · ${formatDayLabel(item.slot.day)} ${slotWindowLabel(item.slot)}`,
      headcount: item.headcount,
      lineTotalRM: item.lineTotalRM,
    })),
  });

  return (
    <div className="animate-rise mx-auto max-w-[560px] px-4 py-10 text-center">
      <Image
        src="/logo.png"
        alt="Board Peeps"
        width={180}
        height={180}
        className="animate-pop mx-auto mb-4 h-[180px] w-[180px] object-contain"
      />
      <h1 className="font-display text-[29px] font-bold">
        Seats reserved, <span className="text-blue">{booking.customerName}</span>!
      </h1>
      <p className="bg-blue-tint text-blue mx-auto mt-3 inline-block rounded-full px-4 py-1.5 text-sm font-extrabold">
        {reference}
      </p>

      <div className="mt-6 rounded-2xl border border-border bg-white p-4 text-left">
        {booking.items.map((item) => (
          <div key={item.id} className="border-border border-b py-3 last:border-b-0">
            <p className="text-[13px] font-extrabold">{slotTableLabel(item.slot)}</p>
            <p className="text-ink-soft text-[11.5px] font-semibold">
              {formatDayLabel(item.slot.day)} · {slotWindowLabel(item.slot)} · {item.headcount} peeps
            </p>
            <p className="text-orange mt-1 text-right text-sm font-extrabold">RM {item.lineTotalRM}</p>
          </div>
        ))}
        <div className="mt-2 flex items-center justify-between">
          <span className="text-[15px] font-black">Total</span>
          <span className="font-display text-orange text-[23px] font-bold">RM {booking.totalPriceRM}</span>
        </div>
      </div>

      <div className="bg-cream border-orange mt-4 rounded-2xl border p-4 text-left text-sm font-bold">
        Your booking is reserved but <span className="text-orange-text">NOT final</span> — send us the
        WhatsApp message to lock it in. 🐱
      </div>

      <div className="mt-4 rounded-2xl border border-border bg-white p-4 text-left">
        <p className="mb-2 text-[13.5px] font-black">Good to know 👇</p>
        <ol className="text-ink-soft space-y-1.5 text-[13px] font-semibold">
          <li>1. {booking.customerName} (the person booking) is responsible for your group&apos;s seats.</li>
          <li>2. Arrive 10 minutes early so the GM can start the teach on time.</li>
        </ol>
      </div>

      <a
        href={waUrl}
        target="_blank"
        rel="noreferrer"
        className="mt-6 flex items-center justify-center gap-2 rounded-full bg-[#25D366] py-3.5 text-[15px] font-extrabold text-white shadow-[0_4px_0_#1AA851]"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.39 1.26 4.81L2 22l5.42-1.35a9.9 9.9 0 0 0 4.62 1.15h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.06h-.01a8.16 8.16 0 0 1-4.16-1.14l-.3-.18-3.09.77.83-3-.19-.31a8.13 8.13 0 0 1-1.25-4.29c0-4.5 3.66-8.15 8.17-8.15 2.18 0 4.23.85 5.77 2.39a8.1 8.1 0 0 1 2.39 5.77c0 4.51-3.67 8.14-8.16 8.14Zm4.47-6.11c-.24-.12-1.44-.71-1.67-.79-.22-.08-.39-.12-.55.12-.16.24-.63.79-.78.95-.14.16-.28.18-.53.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.35-1.67-.14-.24-.02-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.81-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.13 3.64.58.25 1.03.4 1.38.51.58.18 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.11-.22-.17-.46-.29Z" />
        </svg>
        Confirm via WhatsApp
      </a>

      <div className="mt-4">
        <ClearCartLink>← Book more slots</ClearCartLink>
      </div>
    </div>
  );
}
