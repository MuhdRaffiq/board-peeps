import Image from "next/image";

// Games without a photo get a plain printed-looking lid in brand colours, never
// a picture borrowed from another shop.
const LIDS = [
  { bg: "#0668a0", ink: "#ffffff", edge: "#04436a", dot: "#f79c04" },
  { bg: "#f79c04", ink: "#2b1a00", edge: "#b07206", dot: "#ffffff" },
  { bg: "#0b7a4b", ink: "#ffffff", edge: "#064a2d", dot: "#f79c04" },
  { bg: "#1f2d3a", ink: "#ffffff", edge: "#0d151c", dot: "#0a97dc" },
  { bg: "#c4452d", ink: "#ffffff", edge: "#7d2918", dot: "#ffd08a" },
];

function lidFor(slug: string) {
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return LIDS[hash % LIDS.length];
}

export function GameBox({
  slug,
  title,
  imageUrl,
  sizes,
  priority = false,
  dimmed = false,
}: {
  slug: string;
  title: string;
  imageUrl: string | null;
  sizes: string;
  priority?: boolean;
  dimmed?: boolean;
}) {
  const lid = lidFor(slug);
  const [name, subtitle] = title.split(/:\s+/, 2);
  return (
    <div
      className="game-box @container aspect-square w-full overflow-visible"
      style={{ "--box-edge": imageUrl ? "#1f2d3a" : lid.edge, background: lid.bg } as React.CSSProperties}
    >
      {imageUrl ? (
        <Image
          src={imageUrl}
          alt={`${title} box cover`}
          fill
          sizes={sizes}
          priority={priority}
          className={`rounded-[6px] object-cover ${dimmed ? "saturate-[0.35]" : ""}`}
        />
      ) : (
        <div
          className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[6px] p-[9cqw]"
          style={{ color: lid.ink }}
        >
          <span
            aria-hidden="true"
            className="absolute -right-[16cqw] -bottom-[16cqw] h-[62cqw] w-[62cqw] rounded-full opacity-90"
            style={{ background: lid.dot }}
          />
          <span className="font-display relative text-[clamp(1.05rem,13.5cqw,3.4rem)] leading-[0.98] font-extrabold text-balance">
            {name}
          </span>
          {subtitle && (
            <span className="relative max-w-[56%] text-[clamp(0.75rem,5.5cqw,1.15rem)] leading-tight font-bold">
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
