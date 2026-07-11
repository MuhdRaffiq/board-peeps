"use client";

import { useState } from "react";
import Image from "next/image";

export interface GameFormValues {
  id?: string;
  title: string;
  owner: "Aidiel" | "Raffiq";
  complexity: "Casual" | "Medium" | "Heavy";
  type: string;
  maxPlayers: number;
  imageUrl: string;
  description: string;
  adminReview: string;
  adminRating: number | null;
}

const EMPTY: GameFormValues = {
  title: "",
  owner: "Aidiel",
  complexity: "Casual",
  type: "",
  maxPlayers: 4,
  imageUrl: "",
  description: "",
  adminReview: "",
  adminRating: null,
};

export function GameFormModal({
  initial,
  onClose,
  onSaved,
}: {
  initial?: Partial<GameFormValues>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [values, setValues] = useState<GameFormValues>({ ...EMPTY, ...initial });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function set<K extends keyof GameFormValues>(key: K, value: GameFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleFileUpload(file: File) {
    setUploading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/admin/games/upload", { method: "POST", body: formData });
    const data = await res.json();
    setUploading(false);
    if (!res.ok) {
      setError(data.error ?? "Upload failed.");
      return;
    }
    set("imageUrl", data.url);
  }

  async function handleSave() {
    if (!values.title.trim() || !values.type.trim()) {
      setError("Title and type are required.");
      return;
    }
    setSaving(true);
    setError(null);
    const payload = {
      title: values.title.trim(),
      owner: values.owner,
      complexity: values.complexity,
      type: values.type.trim(),
      maxPlayers: Number(values.maxPlayers),
      imageUrl: values.imageUrl.trim() || null,
      description: values.description.trim() || null,
      adminReview: values.adminReview.trim() || null,
      adminRating: values.adminRating,
    };
    const res = await fetch(values.id ? `/api/admin/games/${values.id}` : "/api/admin/games", {
      method: values.id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setSaving(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong.");
      return;
    }
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(20,40,52,0.55)] p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-[520px] overflow-y-auto rounded-[22px] bg-white p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{values.id ? "Edit game" : "Add a game"}</h2>
          <button onClick={onClose} className="text-ink-soft text-xl font-bold">
            ✕
          </button>
        </div>

        {error && (
          <div className="bg-cream-warn text-orange-text mb-4 rounded-[14px] px-4 py-3 text-sm font-bold">
            {error}
          </div>
        )}

        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-extrabold">Title</span>
          <input
            value={values.title}
            onChange={(e) => set("title", e.target.value)}
            className="border-border w-full rounded-[13px] border-2 px-3 py-2.5 text-sm font-bold"
          />
        </label>

        <div className="mb-3 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-sm font-extrabold">Owner</span>
            <select
              value={values.owner}
              onChange={(e) => set("owner", e.target.value as GameFormValues["owner"])}
              className="border-border w-full rounded-[13px] border-2 px-3 py-2.5 text-sm font-bold"
            >
              <option value="Aidiel">Aidiel</option>
              <option value="Raffiq">Raffiq</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-extrabold">Max players</span>
            <input
              type="number"
              min={1}
              max={30}
              value={values.maxPlayers}
              onChange={(e) => set("maxPlayers", Number(e.target.value))}
              className="border-border w-full rounded-[13px] border-2 px-3 py-2.5 text-sm font-bold"
            />
          </label>
        </div>

        <div className="mb-3">
          <span className="mb-1 block text-sm font-extrabold">Complexity</span>
          <div className="flex rounded-[13px] border-2 border-border p-1">
            {(["Casual", "Medium", "Heavy"] as const).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => set("complexity", c)}
                className={`flex-1 rounded-[10px] py-2 text-xs font-extrabold ${
                  values.complexity === c
                    ? c === "Heavy"
                      ? "bg-orange text-white"
                      : "bg-blue text-white"
                    : "text-ink-soft"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-extrabold">Type</span>
          <input
            value={values.type}
            onChange={(e) => set("type", e.target.value)}
            placeholder="Competitive, Party, Coop…"
            className="border-border w-full rounded-[13px] border-2 px-3 py-2.5 text-sm font-bold"
          />
        </label>

        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-extrabold">Description</span>
          <textarea
            rows={2}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            className="border-border w-full rounded-[13px] border-2 px-3 py-2.5 text-sm font-semibold"
          />
        </label>

        <label className="mb-3 block">
          <span className="mb-1 block text-sm font-extrabold">Your review</span>
          <textarea
            rows={3}
            value={values.adminReview}
            onChange={(e) => set("adminReview", e.target.value)}
            className="border-border w-full rounded-[13px] border-2 px-3 py-2.5 text-sm font-semibold"
          />
        </label>

        <label className="mb-4 block">
          <span className="mb-1 flex items-center justify-between text-sm font-extrabold">
            <span>Rating</span>
            <span className="text-orange">
              {values.adminRating ? `★ ${values.adminRating} / 10` : "Not rated"}
            </span>
          </span>
          <input
            type="range"
            min={1}
            max={10}
            step={0.5}
            value={values.adminRating ?? 5}
            onChange={(e) => set("adminRating", Number(e.target.value))}
            className="accent-orange w-full"
          />
        </label>

        <div className="mb-4">
          <span className="mb-1 block text-sm font-extrabold">Picture</span>
          <div className="border-border flex items-center gap-3 rounded-[13px] border-2 border-dashed p-3">
            {values.imageUrl ? (
              <Image src={values.imageUrl} alt="" width={56} height={56} className="h-14 w-14 rounded-lg object-cover" />
            ) : (
              <div className="bg-grey-bg h-14 w-14 rounded-lg" />
            )}
            <div className="flex-1">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0])}
                className="text-xs"
              />
              <input
                value={values.imageUrl}
                onChange={(e) => set("imageUrl", e.target.value)}
                placeholder="…or paste an image URL"
                className="border-border mt-2 w-full rounded-[10px] border px-2 py-1.5 text-xs font-semibold"
              />
              {uploading && <p className="text-ink-soft mt-1 text-xs font-semibold">Uploading…</p>}
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving || uploading}
          className="btn-hard bg-blue w-full rounded-full py-3 text-sm font-extrabold text-white disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save game"}
        </button>
      </div>
    </div>
  );
}
