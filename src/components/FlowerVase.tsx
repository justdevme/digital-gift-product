"use client";

import type { PointerEvent, Ref } from "react";
import { shadeHex } from "@/lib/color";
import { DecorIcon, isOrnament } from "@/components/DecorIcon";
import { ChristmasTree } from "@/components/christmas/ChristmasTree";
import { Snowfall } from "@/components/christmas/Snowfall";
import type { FlowerItem } from "@/lib/types";

export type FlowerVaseProps = {
  ref?: Ref<HTMLDivElement>;
  flowers: FlowerItem[];
  primaryColor: string;
  accentColor: string;
  /** "tree" swaps the vase for a Christmas tree; items are ornaments instead of flowers. */
  variant?: "vase" | "tree";
  /** Tree frame only: "dark" for night-time sections, "light" (default) for pale pages. */
  tone?: "light" | "dark";
  interactive?: boolean;
  selectedId?: string | null;
  onFlowerPointerDown?: (id: string, e: PointerEvent<HTMLButtonElement>) => void;
  note?: string;
  noteColor?: string;
};

export function FlowerVase({
  ref,
  flowers,
  primaryColor,
  accentColor,
  variant = "vase",
  tone = "light",
  interactive = false,
  selectedId,
  onFlowerPointerDown,
  note,
  noteColor,
}: FlowerVaseProps) {
  const isTree = variant === "tree";
  const dark = isTree && tone === "dark";
  const vaseDark = shadeHex(primaryColor, -0.2);
  // Vase shows flowers, tree shows ornaments. The other set stays in the data, so
  // switching templates back and forth never loses a bouquet or a decorated tree.
  const visibleItems = flowers.filter((f) => isOrnament(f.kind) === isTree);

  const emptyText = isTree
    ? interactive
      ? "chọn món quà bên dưới để treo lên cây"
      : "cây thông đang chờ được trang trí"
    : interactive
      ? "chọn hoa bên dưới để bắt đầu cắm"
      : "chưa có bó hoa nào";

  return (
    <div
      ref={ref}
      className={`relative w-full aspect-[4/5] rounded-lg border overflow-hidden ${
        isTree
          ? dark
            ? "bg-[radial-gradient(circle_at_50%_52%,#2A6249_0%,#143626_45%,#0A1D14_100%)] border-white/10"
            : "bg-[#EEF3EF] border-pine-100"
          : "bg-wine-50 border-wine-200"
      }`}
    >
      {isTree ? (
        <>
          <Snowfall count={16} />
          <ChristmasTree
            className="absolute inset-0 h-full w-full"
            // the tree stays evergreen whatever the page theme colour is
            green={dark ? "#2F7556" : "#1F4D3A"}
            gold={accentColor}
          />
        </>
      ) : (
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[36%] h-[20%]"
          style={{
            backgroundColor: vaseDark,
            clipPath: "polygon(15% 0%, 85% 0%, 100% 100%, 0% 100%)",
          }}
        />
      )}

      {visibleItems.map((f) => (
        <button
          key={f.id}
          type="button"
          onPointerDown={
            interactive ? (e) => onFlowerPointerDown?.(f.id, e) : undefined
          }
          className="absolute select-none bg-transparent border-0 p-0 flex items-center justify-center"
          style={{
            left: `${f.x}%`,
            top: `${f.y}%`,
            transform: `translate(-50%, -50%) rotate(${f.rotate}deg) scale(${f.scale})`,
            touchAction: "none",
            cursor: interactive ? "grab" : "default",
            outline:
              interactive && selectedId === f.id
                ? `1.5px dashed ${isTree ? "#FFFFFF" : primaryColor}`
                : "none",
            outlineOffset: "3px",
            borderRadius: "9999px",
          }}
        >
          <DecorIcon kind={f.kind} color={primaryColor} accent={accentColor} />
        </button>
      ))}

      {visibleItems.length === 0 && (
        <p
          className={`absolute inset-x-0 px-6 text-center text-xs italic ${
            isTree ? (dark ? "top-3 text-white/60" : "top-3 text-pine-700/70") : "inset-y-0 flex items-center justify-center text-wine-400"
          }`}
        >
          {emptyText}
        </p>
      )}

      {note && (
        <div
          className={`absolute left-1/2 -translate-x-1/2 bottom-[5%] rounded-md border px-3 py-1 max-w-[85%] ${
            isTree ? "bg-white/95 border-pine-100 shadow-sm" : "bg-cream/95 border-wine-200"
          }`}
        >
          <p
            className="font-handwriting text-xl text-center leading-tight whitespace-nowrap overflow-hidden text-ellipsis"
            style={{ color: noteColor }}
          >
            {note}
          </p>
        </div>
      )}
    </div>
  );
}
