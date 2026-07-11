"use client";

import Image from "next/image";
import Link from "next/link";
import { GameCoverPlaceholder } from "@/components/GameCoverPlaceholder";
import { ComplexityBadge, OwnerBadge, TypeBadge } from "@/components/badges";
import type { GameCardData } from "@/components/GameCard";

interface GameDetail extends GameCardData {
  description: string | null;
  adminReview: string | null;
}

export function GameDetailModal({
  game,
  index,
  onClose,
}: {
  game: GameDetail;
  index: number;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(20,40,52,0.55)] bp:items-center"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-t-[22px] bg-white bp:rounded-[22px]"
      >
        <div className="relative">
          {game.imageUrl ? (
            <div className="relative aspect-video w-full">
              <Image
                src={game.imageUrl}
                alt={game.title}
                fill
                sizes="520px"
                className="object-cover bp:rounded-t-[22px]"
              />
            </div>
          ) : (
            <div className="relative">
              <GameCoverPlaceholder title={game.title} index={index} isHeavy={game.complexity === "Heavy"} />
              <p className="text-ink-soft absolute bottom-2 right-3 text-[11px] font-bold">Photo coming soon</p>
            </div>
          )}
          <button
            onClick={onClose}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-lg font-bold shadow"
          >
            ✕
          </button>
        </div>

        <div className="p-5">
          <h2 className="font-display text-2xl font-bold">{game.title}</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <ComplexityBadge complexity={game.complexity} />
            <TypeBadge type={game.type} />
            <OwnerBadge owner={game.owner} />
          </div>
          <p className="text-ink-soft mt-2 text-sm font-semibold">
            Owner · {game.owner} · 👥 {game.maxPlayers} players
          </p>

          {game.description && <p className="mt-3 text-sm font-semibold">{game.description}</p>}

          {game.adminReview ? (
            <div className="bg-blue-tint mt-4 rounded-2xl p-4">
              <p className="text-blue text-xs font-extrabold">Organizer&apos;s take</p>
              {game.adminRating != null && (
                <p className="text-orange mt-1 text-lg font-black">★ {game.adminRating} / 10</p>
              )}
              <p className="mt-2 text-sm font-semibold">{game.adminReview}</p>
            </div>
          ) : (
            <div className="bg-grey-bg text-ink-soft mt-4 rounded-2xl p-4 text-sm font-semibold">
              No review yet — ask us about it at the table!
            </div>
          )}

          <Link
            href="/"
            className="btn-hard bg-blue mt-5 block rounded-full py-3 text-center text-sm font-extrabold text-white"
          >
            Book a table to play it →
          </Link>
        </div>
      </div>
    </div>
  );
}
