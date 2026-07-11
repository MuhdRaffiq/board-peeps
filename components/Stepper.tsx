"use client";

interface StepperProps {
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
  size?: "sm" | "md";
}

export function Stepper({ value, min, max, onChange, size = "md" }: StepperProps) {
  const btnSize = size === "sm" ? "h-7 w-7" : "h-9 w-9";
  const qtySize = size === "sm" ? "text-sm" : "text-[17px]";

  return (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        aria-label="Decrease"
        onClick={() => onChange(value - 1)}
        className={`border-blue text-blue ${btnSize} flex items-center justify-center rounded-[11px] border-2 bg-white font-black`}
      >
        −
      </button>
      <span className={`min-w-[1.5em] text-center font-display font-extrabold ${qtySize}`}>{value}</span>
      <button
        type="button"
        aria-label="Increase"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        style={{ boxShadow: value >= max ? "none" : "0 2px 0 var(--color-blue-dark)" }}
        className={`${btnSize} flex items-center justify-center rounded-[11px] font-black text-white ${
          value >= max ? "bg-blue-outline text-white/70" : "bg-blue"
        }`}
      >
        +
      </button>
    </div>
  );
}
