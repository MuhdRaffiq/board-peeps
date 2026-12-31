import { DieFace } from "@/components/play/DieFace";
import { FISH_PATH } from "@/components/play/fishPath";
import { DEPTH_NAMES, readyDice, type Turn } from "@/lib/preview/fishing";

const WIDTH = { small: "38%", medium: "78%", large: "125%" };

/** The same table drawn flat, for devices that can't show 3D. */
export function PictureTable({ turn }: { turn: Turn }) {
  const depth = turn.hook?.depth ?? turn.depth;
  return (
    <div className="flex h-full flex-col justify-center gap-4 bg-[#0d4d78] p-5" aria-hidden="true">
      <p className="font-display text-center text-[22px] font-bold text-white">{DEPTH_NAMES[depth]}</p>
      <div className="mx-auto grid w-full max-w-[420px] grid-cols-3 gap-3">
        {turn.sea[depth].map((fish, i) => {
          const shown = turn.hook?.shoal === i;
          return (
            <div
              key={fish.name}
              className={`flex aspect-[3/4] items-center justify-center overflow-hidden rounded-xl border-4 ${
                shown ? "border-orange bg-[#fff8e6]" : "border-white bg-[#5cc4e0]"
              }`}
            >
              <svg viewBox="-70 -45 140 90" className="max-w-none shrink-0" style={{ width: shown ? "78%" : WIDTH[fish.size] }}>
                <path d={FISH_PATH} fill={shown ? fish.color : "#04263a"} />
              </svg>
            </div>
          );
        })}
      </div>
      <div className="flex justify-center gap-3">
        {readyDice(turn).map((d) => (
          <DieFace
            key={d.id}
            value={turn.phase === "intro" || turn.phase === "roll" ? "?" : d.value}
            chosen={d.state === "chosen"}
          />
        ))}
      </div>
    </div>
  );
}
