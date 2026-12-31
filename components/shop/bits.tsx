import type { Availability } from "@prisma/client";
import { AVAILABILITY_LABEL } from "@/lib/shop";

const STYLES: Record<Availability, string> = {
  AVAILABLE: "bg-confirmed text-white",
  OUT_OF_STOCK: "bg-ink text-white",
  COMING_SOON: "bg-blue-tint text-blue-dark",
};

export function AvailabilityTag({ availability }: { availability: Availability }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-[13px] font-extrabold ${STYLES[availability]}`}>
      {AVAILABILITY_LABEL[availability]}
    </span>
  );
}

export function Score({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-[15px] font-extrabold">{label}</p>
      <p className="mt-1.5 flex items-center gap-1.5" role="img" aria-label={`${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <span
            key={n}
            className={`h-5 w-5 rounded-[6px] ${n <= value ? "bg-orange" : "border-2 border-[#c6d2da] bg-white"}`}
          />
        ))}
        <span className="ml-1 text-[15px] font-extrabold">{value}/5</span>
      </p>
    </div>
  );
}

export function facts(p: { complexity: string | null; players: string | null; playTime: string | null }): string {
  return [p.complexity, p.players && `${p.players} players`, p.playTime].filter(Boolean).join(" · ");
}
