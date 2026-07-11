import { getAllSlotsWithAvailability } from "@/lib/get-slots";
import { SlotBrowser } from "@/components/SlotBrowser";

// Seat availability changes as bookings are confirmed — never prerender this.
export const dynamic = "force-dynamic";

export default async function HomePage() {
  const slots = await getAllSlotsWithAvailability();
  const days = Array.from(new Set(slots.map((s) => s.day))).sort();

  return <SlotBrowser slots={slots} days={days} />;
}
