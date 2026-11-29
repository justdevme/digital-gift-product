"use client";

import { useState, type FormEvent } from "react";
import { MAX_WISH_LENGTH, type Wish } from "@/lib/types";

type WishFormProps = {
  /** When set, the wish is saved to this site; otherwise (demo) it only appears locally. */
  slug?: string;
  full: boolean;
  gold: string;
  onAdded: (wish: Wish) => void;
};

const ERRORS: Record<string, string> = {
  rate_limited: "Bạn ghim hơi nhiều rồi, thử lại sau vài phút nhé.",
  full: "Cây đã kín điều ước rồi.",
  empty: "Hãy viết điều ước của bạn trước đã.",
  too_long: "Điều ước hơi dài, hãy rút gọn lại nhé.",
};

export function WishForm({ slug, full, gold, onAdded }: WishFormProps) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [from, setFrom] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean || busy) return;
    setBusy(true);
    setError("");
    try {
      let wish: Wish = { id: crypto.randomUUID(), text: clean, ...(from.trim() ? { from: from.trim() } : {}) };
      if (slug) {
        const res = await fetch(`/api/sites/${slug}/wishes`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: clean, from: from.trim() }),
        });
        const json = (await res.json().catch(() => ({}))) as { wish?: Wish; error?: string };
        if (!res.ok || !json.wish) {
          setError(ERRORS[json.error ?? ""] ?? "Chưa ghim được, thử lại nhé.");
          return;
        }
        wish = json.wish;
      }
      onAdded(wish);
      setText("");
      setDone(true);
      setOpen(false);
    } catch {
      setError("Mất kết nối, thử lại nhé.");
    } finally {
      setBusy(false);
    }
  }

  if (full) {
    return <p className="text-center text-xs text-white/70">Cây đã kín điều ước, cảm ơn mọi người ♥</p>;
  }

  return (
    <div className="mx-auto max-w-sm text-center">
      {!open && (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setDone(false);
          }}
          className="rounded-full border px-6 py-2.5 text-xs uppercase tracking-[0.2em] transition-colors hover:bg-white/10"
          style={{ borderColor: gold, color: gold }}
        >
          {done ? "ghim thêm một điều ước" : "ghim điều ước của bạn"}
        </button>
      )}
      {done && !open && <p className="mt-3 text-xs text-white/75">Đã ghim lên cây, cảm ơn bạn ♥</p>}

      {open && (
        <form
          onSubmit={submit}
          className="space-y-3 rounded-xl border border-white/15 bg-black/25 p-4 text-left backdrop-blur"
        >
          <label className="block">
            <span className="mb-1 block text-[11px] uppercase tracking-[0.2em] text-white/70">điều ước</span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value.slice(0, MAX_WISH_LENGTH))}
              rows={3}
              maxLength={MAX_WISH_LENGTH}
              required
              placeholder="Chúc hai bạn..."
              className="w-full resize-none rounded-md border border-white/20 bg-white/90 px-3 py-2 text-sm text-[#241a14] outline-none focus:ring-2 focus:ring-white/60"
            />
            <span className="mt-0.5 block text-right text-[10px] text-white/55">
              {text.length}/{MAX_WISH_LENGTH}
            </span>
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] uppercase tracking-[0.2em] text-white/70">tên bạn (không bắt buộc)</span>
            <input
              value={from}
              onChange={(e) => setFrom(e.target.value.slice(0, 30))}
              className="w-full rounded-md border border-white/20 bg-white/90 px-3 py-2 text-sm text-[#241a14] outline-none focus:ring-2 focus:ring-white/60"
            />
          </label>
          {error && <p className="text-xs text-red-200">{error}</p>}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={busy || !text.trim()}
              className="flex-1 rounded-md px-4 py-2 text-sm font-medium text-[#2b1d08] disabled:opacity-50"
              style={{ backgroundColor: gold }}
            >
              {busy ? "đang ghim..." : "ghim lên cây"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-md border border-white/25 px-4 py-2 text-sm text-white/80"
            >
              hủy
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
