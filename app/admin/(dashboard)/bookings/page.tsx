import { getAdminBookings, getRevenueByDay } from "@/lib/get-admin-bookings";
import { BookingsView } from "@/components/admin/BookingsView";
import { formatDayLabel } from "@/lib/slots";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const [bookings, revenueByDay] = await Promise.all([getAdminBookings(), getRevenueByDay()]);

  const serializable = bookings.map((b) => ({
    id: b.id,
    createdAt: b.createdAt.toISOString(),
    status: b.status,
    customerName: b.customerName,
    customerPhone: b.customerPhone,
    customerNote: b.customerNote,
    totalPriceRM: b.totalPriceRM,
    photoConsent: b.photoConsent,
    items: b.items.map((i) => ({
      id: i.id,
      headcount: i.headcount,
      lineTotalRM: i.lineTotalRM,
      slot: {
        day: i.slot.day,
        tableNumber: i.slot.tableNumber,
        isHeavy: i.slot.isHeavy,
        gameTitle: i.slot.gameTitle,
        startTime: i.slot.startTime,
        endTime: i.slot.endTime,
      },
    })),
  }));

  const revenue = Array.from(revenueByDay.entries()).map(([day, total]) => ({
    day,
    label: formatDayLabel(day),
    total,
  }));

  return <BookingsView bookings={serializable} revenue={revenue} />;
}
