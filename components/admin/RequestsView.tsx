"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ShopRequestStatus } from "@prisma/client";
import { REQUEST_STATUSES, REQUEST_STATUS_LABEL, requestReference } from "@/lib/shop";

interface RequestRow {
  id: string;
  createdAt: string;
  status: ShopRequestStatus;
  title: string;
  listedRM: number | null;
  customerName: string;
  customerPhone: string;
  deliveryArea: string;
  customerNote: string | null;
  supplier: string | null;
  costRM: number | null;
  soldRM: number | null;
}

const input = "border-border mt-1 w-full rounded-[12px] border-2 bg-white px-3 py-2 text-sm font-bold";

export function RequestsView({
  requests,
  stats,
}: {
  requests: RequestRow[];
  stats: { label: string; value: number }[];
}) {
  const [filter, setFilter] = useState<ShopRequestStatus | "ALL">("ALL");
  const shown = requests.filter((r) => filter === "ALL" || r.status === filter);

  return (
    <div>
      <dl className="mb-6 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3 bp:grid-cols-6">
        {stats.map((s) => (
          <div key={s.label}>
            <dt className="text-ink-soft text-[13px] font-bold">{s.label}</dt>
            <dd className="font-display text-[26px] leading-tight font-bold">{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mb-5 flex flex-wrap gap-2">
        {(["ALL", ...REQUEST_STATUSES] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1.5 text-[13px] font-extrabold ${
              filter === s ? "bg-blue-dark border-blue-dark text-white" : "border-border bg-white"
            }`}
          >
            {s === "ALL" ? "All" : REQUEST_STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      {shown.length === 0 && (
        <p className="text-ink-soft text-sm font-semibold">
          {requests.length === 0 ? "No requests yet. They'll show up here as people send them." : "None with this status."}
        </p>
      )}
      <div className="space-y-4">
        {shown.map((r) => (
          <RequestCard key={r.id} request={r} />
        ))}
      </div>
    </div>
  );
}

const toNumber = (v: string) => (v.trim() === "" ? null : Math.round(Number(v)));

function RequestCard({ request: r }: { request: RequestRow }) {
  const router = useRouter();
  const [status, setStatus] = useState(r.status);
  const [supplier, setSupplier] = useState(r.supplier ?? "");
  const [cost, setCost] = useState(r.costRM?.toString() ?? "");
  const [sold, setSold] = useState(r.soldRM?.toString() ?? "");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const digits = r.customerPhone.replace(/\D/g, "");
  // Malaysian numbers are usually typed as 01x…; wa.me needs the 60 prefix.
  const waNumber = digits.startsWith("0") ? `6${digits}` : digits;
  const margin = cost !== "" && sold !== "" ? Number(sold) - Number(cost) : null;

  async function save() {
    setState("saving");
    const res = await fetch(`/api/admin/requests/${r.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        supplier: supplier.trim() || null,
        costRM: toNumber(cost),
        soldRM: toNumber(sold),
      }),
    }).catch(() => null);
    setState(res?.ok ? "saved" : "error");
    if (res?.ok) router.refresh();
  }

  return (
    <article className="border-border rounded-2xl border bg-white p-4 sm:p-5" onChange={() => setState("idle")}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[17px] font-black">{r.title}</h2>
          <p className="mt-0.5 text-[14px] font-semibold">
            {r.customerName}, {r.deliveryArea}
          </p>
          <p className="text-ink-soft text-[13px] font-semibold">
            {requestReference(r.id)} · {new Date(r.createdAt).toLocaleString("en-MY", { timeZone: "Asia/Kuala_Lumpur" })}
            {r.listedRM != null && ` · listed at RM${r.listedRM}`}
          </p>
        </div>
        <a
          href={`https://wa.me/${waNumber}`}
          target="_blank"
          rel="noopener noreferrer"
          className="bg-whatsapp rounded-full px-4 py-2 text-[13px] font-extrabold text-[#04331a]"
        >
          WhatsApp {r.customerPhone}
        </a>
      </div>
      {r.customerNote && <p className="mt-2 text-[14px] font-semibold italic">“{r.customerNote}”</p>}

      <div className="mt-4 grid grid-cols-2 items-end gap-3 bp:grid-cols-[1.2fr_1.4fr_1fr_1fr_auto]">
        <label className="text-[13px] font-extrabold">
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value as ShopRequestStatus)} className={input}>
            {REQUEST_STATUSES.map((s) => (
              <option key={s} value={s}>
                {REQUEST_STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[13px] font-extrabold">
          Supplier
          <input value={supplier} onChange={(e) => setSupplier(e.target.value)} list="suppliers" className={input} />
          <datalist id="suppliers">
            <option value="Meeples" />
            <option value="Board Game Cafe" />
          </datalist>
        </label>
        <label className="text-[13px] font-extrabold">
          Cost (RM)
          <input type="number" min={0} value={cost} onChange={(e) => setCost(e.target.value)} className={input} />
        </label>
        <label className="text-[13px] font-extrabold">
          Sold for (RM)
          <input type="number" min={0} value={sold} onChange={(e) => setSold(e.target.value)} className={input} />
        </label>
        <button
          onClick={save}
          disabled={state === "saving"}
          className="bg-blue-dark col-span-2 rounded-full px-5 py-2.5 text-sm font-extrabold text-white disabled:opacity-60 bp:col-span-1"
        >
          {state === "saving" ? "Saving…" : "Save"}
        </button>
      </div>
      <p role="status" className="mt-2 text-[13px] font-bold">
        {margin != null && <span className="mr-3">Margin before fees: RM{margin}</span>}
        {state === "saved" && <span className="text-confirmed">Saved</span>}
        {state === "error" && <span className="text-[#a3341f]">That didn&apos;t save. Please try again.</span>}
      </p>
    </article>
  );
}
