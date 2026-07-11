import Image from "next/image";
import { GameCoverPlaceholder } from "@/components/GameCoverPlaceholder";
import { ComplexityBadge, OwnerBadge, TypeBadge } from "@/components/badges";

export interface GameCardData {
  id: string;
  title: string;
  owner: string;
  complexity: string;
  type: string;
  maxPlayers: number;
  imageUrl: string | null;
  adminRating: number | null;
}

export function GameCard({
  game,
  index,
  onClick,
}: {
  game: GameCardData;
  index: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="hover:border-blue overflow-hidden rounded-[18px] border-2 border-border bg-white text-left transition-all hover:shadow-[0_3px_10px_rgba(8,135,198,0.18)]"
    >
      {game.imageUrl ? (
        <div className="relative aspect-4/3 w-full">
          <Image
            src={game.imageUrl}
            alt={game.title}
            fill
            sizes="(min-width: 900px) 190px, 45vw"
            className="object-cover"
          />
        </div>
      ) : (
        <GameCoverPlaceholder title={game.title} index={index} isHeavy={game.complexity === "Heavy"} />
      )}
      <div className="p-3">
        <p className="truncate text-sm font-extrabold">{game.title}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          <ComplexityBadge complexity={game.complexity} />
          <TypeBadge type={game.type} />
          <OwnerBadge owner={game.owner} />
        </div>
        <div className="text-ink-soft mt-2 flex items-center justify-between text-xs font-bold">
          <span>👥 {game.maxPlayers}</span>
          {game.adminRating != null ? (
            <span className="text-orange">★ {game.adminRating}</span>
          ) : (
            <span>not rated yet</span>
          )}
        </div>
      </div>
    </button>
  );
}
