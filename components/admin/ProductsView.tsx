"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Availability, Product } from "@prisma/client";
import { AVAILABILITY_LABEL } from "@/lib/shop";
import { GameBox } from "@/components/shop/GameBox";

type Row = Omit<Product, "createdAt" | "updatedAt">;

const AVAILABILITIES = Object.keys(AVAILABILITY_LABEL) as Availability[];
const input = "border-border mt-1 w-full rounded-[13px] border-2 bg-white px-3 py-2.5 text-sm font-bold";

async function send(url: string, method: string, body: unknown): Promise<string | null> {
  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return null;
    return (await res.json().catch(() => ({}))).error ?? "Something went wrong.";
  } catch {
    return "Couldn't reach the site. Please try again.";
  }
}

export function ProductsView({ products, previewPublic }: { products: Row[]; previewPublic: boolean }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function setAvailability(id: string, availability: Availability) {
    setError(await send(`/api/admin/products/${id}`, "PATCH", { availability }));
    router.refresh();
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">
          {products.length} shop games.{" "}
          <Link href="/play" className="text-blue-dark font-extrabold underline underline-offset-4">
            Open the 3D turn
          </Link>{" "}
          {previewPublic ? "(public)" : "(only you can see it while logged in)"}
        </p>
        <button
          onClick={() => setEditing("new")}
          className="btn-hard bg-blue-dark rounded-full px-4 py-2.5 text-sm font-extrabold text-white"
        >
          Add a shop game
        </button>
      </div>
      {error && <p role="alert" className="bg-cream-warn mb-4 rounded-[14px] px-4 py-3 text-sm font-bold">{error}</p>}

      <div className="divide-border border-border divide-y rounded-2xl border bg-white">
        {products.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 p-3">
            <div className="w-12 shrink-0">
              <GameBox slug={p.slug} title={p.title} imageUrl={p.imageUrl} sizes="48px" />
            </div>
            <div className="min-w-[180px] flex-1">
              <p className="text-[15px] font-extrabold">{p.title}</p>
              <p className="text-ink-soft text-[13px] font-semibold">
                {[
                  p.priceRM != null ? `RM${p.priceRM}` : "no price",
                  p.review ? "reviewed" : "no review",
                  !p.isPublished && "hidden",
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <select
              aria-label={`Availability of ${p.title}`}
              value={p.availability}
              onChange={(e) => setAvailability(p.id, e.target.value as Availability)}
              className="border-border rounded-full border-2 px-3 py-2 text-[13px] font-extrabold"
            >
              {AVAILABILITIES.map((a) => (
                <option key={a} value={a}>
                  {AVAILABILITY_LABEL[a]}
                </option>
              ))}
            </select>
            <button
              onClick={() => setEditing(p)}
              className="border-border rounded-full border-2 px-4 py-2 text-[13px] font-extrabold"
            >
              Edit
            </button>
          </div>
        ))}
      </div>

      {editing && (
        <ProductForm
          product={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);

function ProductForm({ product, onClose, onSaved }: { product: Row | null; onClose: () => void; onSaved: () => void }) {
  const [imageUrl, setImageUrl] = useState(product?.imageUrl ?? "");
  const [busy, setBusy] = useState<"saving" | "uploading" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function upload(file: File) {
    setBusy("uploading");
    setError(null);
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch("/api/admin/games/upload", { method: "POST", body: form });
      const data = await res.json();
      if (res.ok) setImageUrl(data.url);
      else setError(data.error ?? "Upload failed.");
    } catch {
      setError("Upload failed. Please try again.");
    }
    setBusy(null);
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const str = (k: string) => String(f.get(k) ?? "").trim() || null;
    const num = (k: string) => (str(k) === null ? null : Number(str(k)));
    setBusy("saving");
    const problem = await send(
      product ? `/api/admin/products/${product.id}` : "/api/admin/products",
      product ? "PATCH" : "POST",
      {
        title: str("title") ?? "",
        slug: str("slug") ?? slugify(str("title") ?? ""),
        availability: str("availability"),
        priceRM: num("priceRM"),
        complexity: str("complexity"),
        players: str("players"),
        playTime: str("playTime"),
        verdict: str("verdict"),
        review: str("review"),
        goodFor: str("goodFor"),
        skipIf: str("skipIf"),
        complexityScore: num("complexityScore"),
        cinemaScore: num("cinemaScore"),
        instagramUrl: str("instagramUrl"),
        imageUrl: imageUrl || null,
        isPublished: f.get("isPublished") === "on",
        sortOrder: num("sortOrder") ?? 100,
      }
    );
    setBusy(null);
    if (problem) setError(problem);
    else onSaved();
  }

  const textField = (name: keyof Row, label: string, extra: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-extrabold">
      {label}
      <input name={name} defaultValue={(product?.[name] as string | number | null) ?? ""} className={input} {...extra} />
    </label>
  );
  const area = (name: keyof Row, label: string, rows: number) => (
    <label className="block text-sm font-extrabold sm:col-span-2">
      {label}
      <textarea name={name} rows={rows} defaultValue={(product?.[name] as string | null) ?? ""} className={input} />
    </label>
  );
  const scoreField = (name: "complexityScore" | "cinemaScore", label: string) => (
    <label className="block text-sm font-extrabold">
      {label}
      <select name={name} defaultValue={product?.[name] ?? ""} className={input}>
        <option value="">Not scored</option>
        {[1, 2, 3, 4, 5].map((n) => (
          <option key={n} value={n}>
            {n} / 5
          </option>
        ))}
      </select>
    </label>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(20,40,52,0.6)] p-3">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={product ? `Edit ${product.title}` : "Add a shop game"}
        className="max-h-[94vh] w-full max-w-[680px] overflow-y-auto rounded-[22px] bg-white p-5 sm:p-7"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{product ? "Edit shop game" : "Add a shop game"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="h-10 w-10 text-xl font-bold">
            ✕
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {textField("title", "Title", { required: true, maxLength: 160 })}
          {textField("slug", "Page address", { placeholder: "made from the title", maxLength: 80 })}
          <label className="block text-sm font-extrabold">
            Availability
            <select name="availability" defaultValue={product?.availability ?? "COMING_SOON"} className={input}>
              {AVAILABILITIES.map((a) => (
                <option key={a} value={a}>
                  {AVAILABILITY_LABEL[a]}
                </option>
              ))}
            </select>
          </label>
          {textField("priceRM", "Estimated price (RM)", { type: "number", min: 1, step: 1 })}
          <label className="block text-sm font-extrabold">
            Weight
            <select name="complexity" defaultValue={product?.complexity ?? ""} className={input}>
              <option value="">Not set</option>
              <option>Casual</option>
              <option>Medium</option>
              <option>Heavy</option>
            </select>
          </label>
          <div className="grid grid-cols-2 gap-3">
            {textField("players", "Players", { placeholder: "2–4", maxLength: 20 })}
            {textField("playTime", "Play time", { placeholder: "3 hours", maxLength: 40 })}
          </div>
          {scoreField("complexityScore", "Complexity")}
          {scoreField("cinemaScore", "Absolute cinema")}
          <div className="sm:col-span-2">{textField("verdict", "One-line verdict", { maxLength: 160 })}</div>
          {area("review", "Review (leave a blank line between paragraphs)", 7)}
          {area("goodFor", "You'll love it if you like (one per line)", 3)}
          {area("skipIf", "Skip it if (one per line)", 3)}
          <div className="sm:col-span-2">{textField("instagramUrl", "Instagram link", { type: "url" })}</div>
          <div className="text-sm font-extrabold sm:col-span-2">
            Cover photo
            <div className="mt-1 flex items-center gap-4">
              <div className="w-20 shrink-0">
                <GameBox slug={product?.slug ?? "new"} title={product?.title ?? "New game"} imageUrl={imageUrl || null} sizes="80px" />
              </div>
              <div>
                <input
                  type="file"
                  aria-label="Choose a cover photo"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
                  className="text-xs"
                />
                {imageUrl && (
                  <button type="button" onClick={() => setImageUrl("")} className="mt-2 block text-xs underline">
                    Remove photo
                  </button>
                )}
              </div>
            </div>
          </div>
          {textField("sortOrder", "Order in the shop (low shows first)", { type: "number", min: 0, max: 9999 })}
          <label className="flex items-center gap-3 self-end pb-3 text-sm font-extrabold">
            <input
              type="checkbox"
              name="isPublished"
              defaultChecked={product?.isPublished ?? true}
              className="accent-blue-dark h-5 w-5"
            />
            Show on the site
          </label>
        </div>
        {error && <p role="alert" className="bg-cream-warn mt-4 rounded-[14px] px-4 py-3 text-sm font-bold">{error}</p>}
        <button
          disabled={busy !== null}
          className="btn-hard bg-blue-dark mt-5 w-full rounded-full py-3 font-extrabold text-white disabled:opacity-60"
        >
          {busy === "saving" ? "Saving…" : busy === "uploading" ? "Uploading photo…" : "Save"}
        </button>
      </form>
    </div>
  );
}
