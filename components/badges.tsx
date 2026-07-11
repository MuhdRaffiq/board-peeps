export function GmBadge({ gm }: { gm: string }) {
  return (
    <span className="border-blue-outline text-blue rounded-full border bg-white px-2 py-0.5 text-[11px] font-bold">
      GM {gm}
    </span>
  );
}

export function HeavyBadge({ solid = true }: { solid?: boolean }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold tracking-[0.07em] uppercase ${
        solid ? "bg-orange text-white" : "border-cream-border text-orange-text border bg-white"
      }`}
    >
      Heavy
    </span>
  );
}

const COMPLEXITY_STYLES: Record<string, string> = {
  Casual: "border-blue-outline text-blue bg-white border",
  Medium: "bg-blue text-white",
  Heavy: "bg-orange text-white",
};

export function ComplexityBadge({ complexity }: { complexity: string }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[9.5px] font-extrabold tracking-[0.05em] uppercase ${
        COMPLEXITY_STYLES[complexity] ?? "bg-grey-bg text-ink-soft"
      }`}
    >
      {complexity}
    </span>
  );
}

export function OwnerBadge({ owner }: { owner: string }) {
  return (
    <span className="border-blue-outline text-blue rounded-full border bg-white px-2 py-0.5 text-[11px] font-bold">
      {owner}
    </span>
  );
}

export function TypeBadge({ type }: { type: string }) {
  return (
    <span className="border-border text-ink-soft rounded-full border bg-white px-2 py-0.5 text-[11px] font-bold">
      {type}
    </span>
  );
}
