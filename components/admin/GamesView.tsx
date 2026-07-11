"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ComplexityBadge } from "@/components/badges";
import { GameFormModal, type GameFormValues } from "@/components/admin/GameFormModal";

interface Game {
  id: string;
  title: string;
  owner: "Aidiel" | "Raffiq";
  complexity: "Casual" | "Medium" | "Heavy";
  type: string;
  maxPlayers: number;
  imageUrl: string | null;
  description: string | null;
  adminReview: string | null;
  adminRating: number | null;
}

export function GamesView({ games }: { games: Game[] }) {
  const router = useRouter();
  const [modalGame, setModalGame] = useState<Partial<GameFormValues> | undefined>(undefined);
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Game | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openAdd() {
    setModalGame(undefined);
    setShowModal(true);
  }

  function openEdit(game: Game) {
    setModalGame({
      id: game.id,
      title: game.title,
      owner: game.owner,
      complexity: game.complexity,
      type: game.type,
      maxPlayers: game.maxPlayers,
      imageUrl: game.imageUrl ?? "",
      description: game.description ?? "",
      adminReview: game.adminReview ?? "",
      adminRating: game.adminRating,
    });
    setShowModal(true);
  }

  function handleSaved() {
    setShowModal(false);
    router.refresh();
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    await fetch(`/api/admin/games/${deleteTarget.id}`, { method: "DELETE" });
    setDeleting(false);
    setDeleteTarget(null);
    router.refresh();
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <p className="text-ink-soft text-sm font-semibold">{games.length} games in the library</p>
        <button
          onClick={openAdd}
          className="btn-hard bg-blue rounded-full px-4 py-2.5 text-sm font-extrabold text-white"
        >
          + Add a game
        </button>
      </div>

      <div className="divide-border divide-y rounded-2xl border border-border bg-white">
        {games.map((game) => (
          <div key={game.id} className="flex items-center gap-3 p-3">
            {game.imageUrl ? (
              <Image src={game.imageUrl} alt="" width={40} height={40} className="h-10 w-10 rounded-lg object-cover" />
            ) : (
              <div className="bg-grey-bg flex h-10 w-10 items-center justify-center rounded-lg text-xs">🎲</div>
            )}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold">{game.title}</p>
              <p className="text-ink-soft flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                <ComplexityBadge complexity={game.complexity} />
                <span>{game.type}</span>
                <span>· {game.owner}</span>
                <span>· 👥 {game.maxPlayers}</span>
                {game.adminRating != null && <span>· ★ {game.adminRating}/10</span>}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              {!game.imageUrl && (
                <span className="bg-cream text-orange-text rounded-full px-2 py-0.5 text-[10px] font-extrabold">
                  no image
                </span>
              )}
              {!game.adminReview && (
                <span className="bg-cream text-orange-text rounded-full px-2 py-0.5 text-[10px] font-extrabold">
                  no review
                </span>
              )}
              <button
                onClick={() => openEdit(game)}
                className="border-border rounded-full border px-3 py-1.5 text-xs font-extrabold"
              >
                Edit
              </button>
              <button
                onClick={() => setDeleteTarget(game)}
                className="text-ink-soft hover:text-orange px-2 text-xs font-extrabold"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <GameFormModal initial={modalGame} onClose={() => setShowModal(false)} onSaved={handleSaved} />
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(20,40,52,0.55)] p-4"
          onClick={() => setDeleteTarget(null)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-[360px] rounded-[22px] bg-white p-6 text-center">
            <p className="font-display text-lg font-bold">Delete &ldquo;{deleteTarget.title}&rdquo;?</p>
            <p className="text-ink-soft mt-1 text-sm font-semibold">This can&apos;t be undone.</p>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="border-border flex-1 rounded-full border px-4 py-2.5 text-sm font-extrabold"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 rounded-full bg-orange px-4 py-2.5 text-sm font-extrabold text-white disabled:opacity-60"
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
