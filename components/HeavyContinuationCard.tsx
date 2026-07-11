import { HeavyBadge } from "@/components/badges";

export function HeavyContinuationCard({ gameTitle, endTime }: { gameTitle: string; endTime: string }) {
  return (
    <div className="border-cream-border bg-cream-soft flex min-h-[104px] flex-col justify-between gap-2 rounded-2xl border-2 border-dashed p-3">
      <HeavyBadge solid={false} />
      <p className="font-display text-[15px] font-bold leading-tight">{gameTitle}</p>
      <p className="text-[#B07206] text-[11px] font-bold">In progress · until {endTime}</p>
    </div>
  );
}
