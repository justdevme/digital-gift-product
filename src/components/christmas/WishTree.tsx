"use client";

import { useState } from "react";
import { MAX_WISHES, type Wish } from "@/lib/types";

type WishTreeProps = {
  wishes: Wish[];
  /** Ink colour of the handwritten wishes. */
  ink?: string;
  className?: string;
};

const PIN_COLORS = [
  ["#7ED957", "#2F8F1F"], // green
  ["#FF5A4F", "#B01F17"], // red
  ["#FFD84D", "#C49A00"], // yellow
  ["#4FC3F7", "#1B78A8"], // blue
] as const;

/** Rows needed so that rows*(rows+1)/2 slots hold every wish; never fewer than 4 so the tree reads as a tree. */
function rowsFor(count: number) {
  let rows = 4;
  while ((rows * (rows + 1)) / 2 < count && rows < 6) rows++;
  return rows;
}

/** Spread real notes over the slots (top note always real) instead of filling from the top. */
function pickSlots(count: number, total: number): number[] {
  if (count >= total) return Array.from({ length: total }, (_, i) => i);
  const used = new Set<number>([0]);
  for (let i = 1; i < count; i++) {
    let target = Math.round((i * (total - 1)) / (count - 1));
    while (used.has(target)) target = (target + 1) % total;
    used.add(target);
  }
  return [...used];
}

export function WishTree({ wishes, ink = "#8E1C16", className = "" }: WishTreeProps) {
  const [focused, setFocused] = useState<string | null>(null);

  const list = wishes.filter((w) => w.text.trim()).slice(0, MAX_WISHES);
  const rows = rowsFor(Math.max(list.length, 1));
  const total = (rows * (rows + 1)) / 2;

  // Geometry in "container widths": notes are square and overlap vertically.
  const w = 34 - (rows - 4) * 4;
  const step = (100 - w) / (rows - 1);
  const stepY = w * 0.7;
  const height = (rows - 1) * stepY + w;

  const slotOfWish = new Map<number, Wish>();
  pickSlots(list.length, total).forEach((slot, i) => slotOfWish.set(slot, list[i]));

  const slots: { row: number; col: number; index: number }[] = [];
  let index = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c <= r; c++) slots.push({ row: r, col: c, index: index++ });
  }

  return (
    <div
      className={`relative mx-auto w-full max-w-[520px] ${className}`}
      style={{ aspectRatio: `100 / ${height}`, containerType: "inline-size" }}
    >
      {slots.map(({ row, col, index: i }) => {
        const wish = slotOfWish.get(i);
        const centerX = 50 + (col - row / 2) * step;
        const left = centerX - w / 2;
        const top = ((row * stepY) / height) * 100;
        const tilt = wish ? ((i * 23) % 9) - 4 : ((i * 37) % 13) - 6;
        const [pinLight, pinDark] = PIN_COLORS[i % PIN_COLORS.length];
        const isFocused = wish && focused === wish.id;

        return (
          <div
            key={i}
            className="absolute"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: `${w}%`,
              aspectRatio: "1",
              zIndex: isFocused ? 60 : wish ? 20 + i : 1 + i,
              transform: `rotate(${isFocused ? 0 : tilt}deg) scale(${isFocused ? 1.7 : 1})`,
              transition: "transform .35s cubic-bezier(.2,.8,.2,1)",
            }}
          >
            {wish ? (
              <button
                type="button"
                onClick={() => setFocused(isFocused ? null : wish.id)}
                aria-label={`điều ước: ${wish.text}`}
                aria-expanded={Boolean(isFocused)}
                className="relative block h-full w-full cursor-pointer bg-[#FBFAF7] p-[11%] pt-[15%] text-left shadow-[0_8px_18px_rgba(0,0,0,.35)] outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span
                  className={`font-cormorant block italic font-semibold leading-[1.18] ${
                    isFocused ? "" : "line-clamp-5"
                  }`}
                  style={{ color: ink, fontSize: "max(10.5px, 2.9cqw)" }}
                >
                  {wish.text}
                </span>
                {wish.from && (
                  <span className="mt-[6%] block text-[1.6cqw] uppercase tracking-[0.16em] text-black/40">
                    — {wish.from}
                  </span>
                )}
              </button>
            ) : (
              <div
                aria-hidden
                className="h-full w-full bg-white/80 shadow-[0_6px_14px_rgba(0,0,0,.25)]"
                style={{ backgroundImage: "linear-gradient(135deg, rgba(255,255,255,.5), rgba(255,255,255,0))" }}
              />
            )}
            <span
              aria-hidden
              className="absolute left-1/2 top-[-5%] block h-[9%] w-[9%] min-h-[10px] min-w-[10px] -translate-x-1/2 rounded-full"
              style={{
                background: `radial-gradient(circle at 35% 30%, #fff 0, ${pinLight} 28%, ${pinDark} 100%)`,
                boxShadow: "0 3px 5px rgba(0,0,0,.4)",
                opacity: wish ? 1 : 0.5,
              }}
            />
          </div>
        );
      })}
    </div>
  );
}
