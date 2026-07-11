"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error ?? "Something went wrong.");
      setSubmitting(false);
      return;
    }
    router.push("/admin");
    router.refresh();
  }

  return (
    <div className="bg-page flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-[380px] rounded-2xl border border-border bg-white p-6 text-center shadow-[0_2px_8px_rgba(8,135,198,0.06)]">
        <Image
          src="/logo.png"
          alt="Board Peeps"
          width={120}
          height={120}
          className="mx-auto mb-3 h-[120px] w-[120px] object-contain"
        />
        <h1 className="font-display text-2xl font-bold">The GM&apos;s Den</h1>
        <p className="text-ink-soft mt-1 mb-6 text-sm font-semibold">
          Organizers only — players, go grab a seat!
        </p>

        <form onSubmit={handleSubmit} className="text-left">
          {error && (
            <div className="bg-cream-warn text-orange-text mb-4 rounded-[14px] px-4 py-3 text-sm font-bold">
              {error}
            </div>
          )}
          <label className="mb-3 block">
            <span className="mb-1 block text-sm font-extrabold">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="border-border w-full rounded-[14px] border-2 px-[14px] py-[13px] text-[15px] font-bold"
            />
          </label>
          <label className="mb-5 block">
            <span className="mb-1 block text-sm font-extrabold">Password</span>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border-border w-full rounded-[14px] border-2 px-[14px] py-[13px] text-[15px] font-bold"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="btn-hard bg-blue w-full rounded-full py-3.5 text-[15px] font-extrabold text-white disabled:opacity-60"
          >
            {submitting ? "Let me in…" : "Let me in"}
          </button>
        </form>
      </div>
    </div>
  );
}
