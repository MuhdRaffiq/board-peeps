function FivePipDie({ dieColor, pipColor }: { dieColor: string; pipColor: string }) {
  return (
    <svg width="56" height="56" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="20" height="20" rx="5" fill={dieColor} />
      <circle cx="7.5" cy="7.5" r="1.8" fill={pipColor} />
      <circle cx="16.5" cy="7.5" r="1.8" fill={pipColor} />
      <circle cx="7.5" cy="16.5" r="1.8" fill={pipColor} />
      <circle cx="16.5" cy="16.5" r="1.8" fill={pipColor} />
      <circle cx="12" cy="12" r="1.8" fill={pipColor} />
    </svg>
  );
}

export function GameCoverPlaceholder({
  title,
  index,
  isHeavy,
}: {
  title: string;
  index: number;
  isHeavy: boolean;
}) {
  let bg = "#0887C6";
  let dieColor = "white";
  let pipColor = "#F79C04";
  let textColor = "text-white";

  if (isHeavy) {
    bg = "#F79C04";
    dieColor = "white";
    pipColor = "#0887C6";
    textColor = "text-white";
  } else if (index % 2 === 1) {
    bg = "#EAF6FC";
    dieColor = "#0887C6";
    pipColor = "#F79C04";
    textColor = "text-blue";
  }

  return (
    <div
      style={{ backgroundColor: bg }}
      className="flex aspect-4/3 w-full flex-col items-center justify-center gap-2 rounded-t-[18px] p-3"
    >
      <FivePipDie dieColor={dieColor} pipColor={pipColor} />
      <p className={`line-clamp-2 text-center text-xs font-extrabold ${textColor}`}>{title}</p>
    </div>
  );
}
