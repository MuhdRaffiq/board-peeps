"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { GameCard, type GameCardData } from "@/components/GameCard";
import { GameDetailModal } from "@/components/GameDetailModal";

interface Game extends GameCardData {
  description: string | null;
  adminReview: string | null;
}

const COMPLEXITIES = ["All", "Casual", "Medium", "Heavy"] as const;

export function LibraryBrowser({ games }: { games: Game[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const [complexity, setComplexity] = useState<(typeof COMPLEXITIES)[number]>("All");
  const [owner, setOwner] = useState<"All" | "Aidiel" | "Raffiq">("All");
  const [type, setType] = useState("All");

  const openId = searchParams.get("game");
  const openGame = games.find((g) => g.id === openId) ?? null;
  const openIndex = games.findIndex((g) => g.id === openId);

  const types = useMemo(() => Array.from(new Set(games.map((g) => g.type))).sort(), [games]);

  const filtered = useMemo(() => {
    return games.filter((g) => {
      if (complexity !== "All" && g.complexity !== complexity) return false;
      if (owner !== "All" && g.owner !== owner) return false;
      if (type !== "All" && g.type !== type) return false;
      if (search.trim() && !g.title.toLowerCase().includes(search.trim().toLowerCase())) return false;
      return true;
    });
  }, [games, complexity, owner, type, search]);

  function openGameModal(id: string) {
    router.push(`/library?game=${id}`, { scroll: false });
  }
  function closeModal() {
    router.push("/library", { scroll: false });
  }

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8">
      <h1 className="font-display text-[27px] font-bold">The Library</h1>
      <p className="text-ink-soft mb-5 text-sm font-semibold">{filtered.length} games</p>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title…"
          className="border-border w-full max-w-[220px] rounded-full border-2 px-4 py-2 text-sm font-semibold"
        />
        {COMPLEXITIES.map((c) => (
          <button
            key={c}
            onClick={() => setComplexity(c)}
            className={`rounded-full border-2 px-3 py-1.5 text-xs font-extrabold ${
              complexity === c ? "bg-blue border-blue text-white" : "border-border bg-white"
            }`}
          >
            {c}
          </button>
        ))}
        <span className="bg-border mx-1 h-6 w-px" />
        {(["All", "Aidiel", "Raffiq"] as const).map((o) => (
          <button
            key={o}
            onClick={() => setOwner(o)}
            className={`rounded-full border-2 px-3 py-1.5 text-xs font-extrabold ${
              owner === o ? "bg-blue border-blue text-white" : "border-border bg-white"
            }`}
          >
            {o}
          </button>
        ))}
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className="border-border rounded-full border-2 px-3 py-2 text-xs font-extrabold"
        >
          <option value="All">All types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-3 bp:grid-cols-[repeat(auto-fill,minmax(190px,1fr))]">
        {filtered.map((game, i) => (
          <GameCard key={game.id} game={game} index={i} onClick={() => openGameModal(game.id)} />
        ))}
      </div>

      {openGame && (
        <GameDetailModal game={openGame} index={Math.max(openIndex, 0)} onClose={closeModal} />
      )}
    </div>
  );
}
