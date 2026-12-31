import { SEA, DEPTH_NAMES, target, type Turn } from "@/lib/preview/fishing";

const WIDTH = { small: "34%", medium: "54%", large: "78%" };

/** The same table drawn flat, for devices that can't show 3D. */
export function PictureTable({ turn }: { turn: Turn }) {
  const shown = target(turn);
  return (
    <div className="flex h-full flex-col justify-center gap-4 bg-[#0d4d78] p-5" aria-hidden="true">
      <p className="font-display text-center text-[22px] font-bold text-white">{DEPTH_NAMES[turn.depth]}</p>
      <div className="mx-auto grid w-full max-w-[520px] grid-cols-3 gap-3">
        {SEA[turn.depth].map((shoal, i) => (
          <div key={i} className="flex aspect-[4/3] items-center justify-center rounded-xl border-4 border-[#e9dcc0] bg-[#9fdcf0]">
            <svg viewBox="-70 -45 140 90" style={{ width: WIDTH[shoal.shadow] }}>
              <path
                d="M-62 30L-36 0L-62-30Q-45-12-28-8Q20-42 62 0Q20 42-28 8Q-45 12-62 30Z"
                fill={shown === shoal && turn.result !== "escaped" ? shoal.creature.color : "#04263a"}
              />
            </svg>
          </div>
        ))}
      </div>
      <div className="flex justify-center gap-3">
        {turn.dice
          .filter((d) => d.state !== "gone")
          .map((d) => (
            <span
              key={d.id}
              className={`flex h-12 w-12 items-center justify-center rounded-xl text-xl font-black text-[#1f2d3a] ${
                d.state === "chosen" ? "bg-orange" : "bg-[#fffaf0]"
              }`}
            >
              {turn.phase === "intro" || turn.phase === "roll" ? "?" : d.value}
            </span>
          ))}
      </div>
    </div>
  );
}
