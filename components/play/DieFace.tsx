/** A flat picture of one die: a wooden post with pointed ends. */
export function DieFace({ value, chosen = false }: { value: number | "?"; chosen?: boolean }) {
  return (
    <span
      className="flex h-[60px] w-10 items-center justify-center text-[22px] font-black text-[#1f2d3a]"
      style={{
        clipPath: "polygon(50% 0, 100% 18%, 100% 82%, 50% 100%, 0 82%, 0 18%)",
        background: `linear-gradient(${chosen ? "#f79c04" : "#fffaf0"} 70%, #0a97dc 70%)`,
      }}
    >
      {value}
    </span>
  );
}
