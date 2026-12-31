import Link from "next/link";
import { getAllSlotsWithAvailability } from "@/lib/get-slots";
import { todayInMalaysia } from "@/lib/slots";
import { SlotBrowser } from "@/components/SlotBrowser";

export const metadata = {
  title: "Events",
  description: "Book a seat at a Board Peeps board game event.",
};

// Seat availability changes as bookings are confirmed — never prerender this.
export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const today = todayInMalaysia();
  const slots = (await getAllSlotsWithAvailability()).filter((s) => s.day >= today);
  const days = Array.from(new Set(slots.map((s) => s.day))).sort();

  return (
    <>
      {days.length > 0 ? (
        <SlotBrowser slots={slots} days={days} />
      ) : (
        <div className="mx-auto max-w-[640px] px-4 pt-20 pb-10 text-center">
          <h1 className="font-display text-[34px] leading-tight font-bold sm:text-[44px]">No event on the calendar</h1>
          <p className="text-ink-soft mx-auto mt-3 max-w-[46ch] font-semibold">
            When we set the next date, you&apos;ll be able to book your seat here. Follow us on Instagram for news.
          </p>
          <a
            href="https://www.instagram.com/boardpeeps_/"
            className="btn-hard bg-blue mt-6 inline-block rounded-full px-6 py-3 font-extrabold text-white"
          >
            Follow @boardpeeps_
          </a>
        </div>
      )}
      <p className="px-4 pb-16 text-center font-bold">
        <Link href="/library" className="text-blue hover:text-blue-dark underline underline-offset-4">
          See the games we bring to the table
        </Link>
      </p>
    </>
  );
}
