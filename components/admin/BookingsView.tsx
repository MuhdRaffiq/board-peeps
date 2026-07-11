"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { slotTableLabel, slotWindowLabel, formatDayLabel } from "@/lib/slots";

type Status = "PENDING" | "CONFIRMED" | "REJECTED";

interface BookingItem {
  id: string;
  headcount: number;
  lineTotalRM: number;
  slot: {
    day: string;
    tableNumber: number;
    isHeavy: boolean;
    gameTitle: string | null;
    startTime: string;
    endTime: string;
  };
}

interface Booking {
  id: string;
  createdAt: string;
  status: Status;
  customerName: string;
  customerPhone: string;
  customerNote: string | null;
  totalPriceRM: number;
  photoConsent: boolean;
  items: BookingItem[];
}

interface Overage {
  slotLabel: string;
  maxPlayers: number;
  alreadyConfirmed: number;
  requestedHeadcount: number;
  afterConfirm: number;
}

const STATUS_STYLES: Record<Status, string> = {
  PENDING: "bg-cream-warn text-orange-text",
  CONFIRMED: "bg-confirmed-bg text-confirmed",
  REJECTED: "bg-grey-bg text-ink-soft",
};

const FILTERS: Array<Status | "ALL"> = ["ALL", "PENDING", "CONFIRMED", "REJECTED"];

export function BookingsView({
  bookings,
  revenue,
}: {
  bookings: Booking[];
  revenue: { day: string; label: string; total: number }[];
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<Status | "ALL">("ALL");
  const [dayFilter, setDayFilter] = useState<string>("ALL");
  const [warnBookingId, setWarnBookingId] = useState<string | null>(null);
  const [overages, setOverages] = useState<Overage[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);

  const days = useMemo(
    () => Array.from(new Set(bookings.flatMap((b) => b.items.map((i) => i.slot.day)))).sort(),
    [bookings]
  );

  const filtered = bookings.filter((b) => {
    if (filter !== "ALL" && b.status !== filter) return false;
    if (dayFilter !== "ALL" && !b.items.some((i) => i.slot.day === dayFilter)) return false;
    return true;
  });

  async function confirmBooking(id: string, force = false) {
    setBusyId(id);
    const res = await fetch(`/api/admin/bookings/${id}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ force }),
    });
    const data = await res.json().catch(() => ({}));
    setBusyId(null);
    if (res.status === 409 && data.warning) {
      setWarnBookingId(id);
      setOverages(data.overages ?? []);
      return;
    }
    if (!res.ok) {
      alert(data.error ?? "Something went wrong.");
      return;
    }
    setWarnBookingId(null);
    router.refresh();
  }

  async function rejectBooking(id: string) {
    setBusyId(id);
    const res = await fetch(`/api/admin/bookings/${id}/reject`, { method: "POST" });
    setBusyId(null);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      alert(data.error ?? "Something went wrong.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      {revenue.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-3">
          {revenue.map((r) => (
            <div key={r.day} className="rounded-2xl border border-border bg-white px-4 py-3">
              <p className="text-ink-soft text-[11px] font-bold">{r.label} revenue</p>
              <p className="font-display text-blue text-xl font-bold">RM {r.total}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full border px-3 py-1.5 text-xs font-extrabold ${
              filter === f ? "bg-blue border-blue text-white" : "border-border bg-white"
            }`}
          >
            {f === "ALL" ? "All" : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
        <span className="bg-border mx-1 w-px" />
        <button
          onClick={() => setDayFilter("ALL")}
          className={`rounded-full border px-3 py-1.5 text-xs font-extrabold ${
            dayFilter === "ALL" ? "bg-blue border-blue text-white" : "border-border bg-white"
          }`}
        >
          Both days
        </button>
        {days.map((d) => (
          <button
            key={d}
            onClick={() => setDayFilter(d)}
            className={`rounded-full border px-3 py-1.5 text-xs font-extrabold ${
              dayFilter === d ? "bg-blue border-blue text-white" : "border-border bg-white"
            }`}
          >
            {formatDayLabel(d)}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.length === 0 && (
          <p className="text-ink-soft text-sm font-semibold">No bookings here yet.</p>
        )}
        {filtered.map((b) => (
          <div key={b.id} className="rounded-2xl border border-border bg-white p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[15px] font-black">{b.customerName}</p>
                <p className="text-ink-soft text-xs font-semibold">
                  {b.customerPhone} · {new Date(b.createdAt).toLocaleString("en-MY")}
                </p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-extrabold ${STATUS_STYLES[b.status]}`}>
                {b.status}
              </span>
            </div>

            <div className="mt-3 space-y-1">
              {b.items.map((item) => (
                <p key={item.id} className="text-[12.5px] font-semibold">
                  {slotTableLabel(item.slot)} · {formatDayLabel(item.slot.day)}{" "}
                  {slotWindowLabel(item.slot)} — {item.headcount} pax — RM {item.lineTotalRM}
                </p>
              ))}
            </div>

            {b.customerNote && (
              <p className="text-ink-soft mt-2 text-[12.5px] italic">&ldquo;{b.customerNote}&rdquo;</p>
            )}
            {b.photoConsent && <p className="text-blue mt-1 text-[11px] font-bold">📸 Photo consent given</p>}

            <div className="mt-3 flex items-center justify-between">
              <span className="text-orange text-sm font-extrabold">Total RM {b.totalPriceRM}</span>
              {b.status === "PENDING" && (
                <div className="flex gap-2">
                  <button
                    disabled={busyId === b.id}
                    onClick={() => rejectBooking(b.id)}
                    className="border-border rounded-full border px-4 py-2 text-xs font-extrabold disabled:opacity-50"
                  >
                    Reject
                  </button>
                  <button
                    disabled={busyId === b.id}
                    onClick={() => confirmBooking(b.id)}
                    className="bg-blue rounded-full px-4 py-2 text-xs font-extrabold text-white disabled:opacity-50"
                  >
                    Confirm ✓
                  </button>
                </div>
              )}
            </div>

            {warnBookingId === b.id && (
              <div className="bg-cream-warn border-orange mt-3 rounded-2xl border p-3">
                <p className="text-orange-text text-sm font-black">⚠ Hold up — this would overfill the table</p>
                <ul className="text-orange-text mt-1 space-y-0.5 text-xs font-semibold">
                  {overages.map((o, i) => (
                    <li key={i}>
                      {o.slotLabel}: only {o.maxPlayers - o.alreadyConfirmed} seat(s) left (
                      {o.alreadyConfirmed}/{o.maxPlayers} filled). Confirming makes it {o.afterConfirm}/
                      {o.maxPlayers}.
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex gap-2">
                  <button
                    onClick={() => setWarnBookingId(null)}
                    className="border-orange text-orange-text rounded-full border px-3 py-1.5 text-xs font-extrabold"
                  >
                    Never mind
                  </button>
                  <button
                    onClick={() => confirmBooking(b.id, true)}
                    className="bg-orange rounded-full px-3 py-1.5 text-xs font-extrabold text-white"
                  >
                    Confirm anyway
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
