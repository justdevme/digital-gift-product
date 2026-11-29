"use client";

import type { KeyboardEvent } from "react";
import { OrnamentIcon } from "@/components/christmas/OrnamentIcon";

type VelvetEnvelopeProps = {
  open?: boolean;
  /** Omit for a display-only envelope (e.g. in a marketing mockup). */
  onOpen?: () => void;
  /** Small caps line at the top right of the card. */
  eyebrow: string;
  /** Large calligraphy title. */
  title: string;
  /** Couple names, shown in small caps under the title. */
  names: string;
  /** Right-hand detail under the title, e.g. a date. */
  detail: string;
  photoUrl?: string;
  gold?: string;
};

// Geometry in % of the outer box (height ≈ 1.06 × width): envelope body starts at 39.6%.
const BODY_TOP = 39.6;
const BODY_H = 100 - BODY_TOP;

export function VelvetEnvelope({
  open = false,
  onOpen,
  eyebrow,
  title,
  names,
  detail,
  photoUrl,
  gold = "#D2AE5C",
}: VelvetEnvelopeProps) {
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!open) onOpen?.();
    }
  }

  return (
    <div className="mx-auto w-full max-w-[520px]" style={{ containerType: "inline-size" }}>
      <div
        role={onOpen ? "button" : undefined}
        tabIndex={onOpen && !open ? 0 : -1}
        aria-label={onOpen ? (open ? "thiệp đã được lấy ra" : "chạm để lấy thiệp ra") : undefined}
        aria-pressed={onOpen ? open : undefined}
        onClick={() => !open && onOpen?.()}
        onKeyDown={onKey}
        className={`relative w-full select-none outline-none focus-visible:ring-2 focus-visible:ring-white/70 ${
          open || !onOpen ? "cursor-default" : "cursor-pointer"
        }`}
        style={{ aspectRatio: "100 / 106" }}
      >
        {/* open flap, behind the card */}
        <div
          className="absolute left-0 right-0"
          style={{ top: `${BODY_TOP - 26.4}%`, height: "26.4%", filter: "drop-shadow(0 -2px 3px rgba(0,0,0,.35))" }}
        >
          <div
            className="velvet h-full w-full bg-[#8E1F18]"
            style={{ clipPath: "polygon(0 100%, 50% 0, 100% 100%)" }}
          />
        </div>

        {/* envelope back */}
        <div
          className="velvet absolute left-0 right-0 rounded-[3px] bg-[#6E1510] shadow-[0_18px_40px_rgba(0,0,0,.55)]"
          style={{ top: `${BODY_TOP}%`, height: `${BODY_H}%` }}
        />

        {/* invitation card */}
        <div
          className="absolute left-[8%] right-[8%] transition-transform duration-[900ms] ease-[cubic-bezier(.2,.8,.2,1)]"
          style={{
            top: "24%",
            height: "56.6%",
            transform: open ? "translateY(-28%)" : "translateY(0)",
            zIndex: 2,
          }}
        >
          <div className="paper-grain relative h-full w-full overflow-hidden rounded-[2px] bg-[#EFE6D4] shadow-[0_6px_18px_rgba(0,0,0,.35)]">
            <p
              className="absolute right-[6%] top-[7%] uppercase tracking-[0.22em] text-[#2b2118]"
              style={{ fontSize: "2.1cqw" }}
            >
              {eyebrow}
            </p>
            <p
              className="font-script absolute inset-x-0 text-center leading-none text-[#17120d]"
              style={{ top: "15%", fontSize: "11.5cqw" }}
            >
              {title}
            </p>
            <div
              className="absolute inset-x-[7%] flex items-baseline justify-between uppercase tracking-[0.12em] text-[#2b2118]"
              style={{ top: "39%", fontSize: "2.2cqw" }}
            >
              <span className="max-w-[55%] truncate">{names}</span>
              <span>{detail}</span>
            </div>
            <div
              className="absolute left-1/2 flex -translate-x-1/2 items-end justify-center overflow-hidden"
              style={{ bottom: "-1%", width: "30%", height: "36%" }}
            >
              {photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={photoUrl} alt="" className="h-full w-full rounded-t-full object-cover" />
              ) : (
                <div className="mb-2">
                  <OrnamentIcon kind="ball" gold={gold} size={44} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* front pocket: two side flaps and the lower flap */}
        <div
          className="absolute left-0 right-0"
          style={{ top: `${BODY_TOP}%`, height: `${BODY_H}%`, zIndex: 3, filter: "drop-shadow(0 0 2px rgba(0,0,0,.35))" }}
        >
          <div
            className="velvet absolute inset-0 bg-[#9C2820]"
            style={{ clipPath: "polygon(0 0, 52% 54%, 0 100%)" }}
          />
          <div
            className="velvet absolute inset-0 bg-[#942119]"
            style={{ clipPath: "polygon(100% 0, 48% 54%, 100% 100%)" }}
          />
        </div>
        <div
          className="absolute left-0 right-0"
          style={{ top: `${BODY_TOP}%`, height: `${BODY_H}%`, zIndex: 4, filter: "drop-shadow(0 -2px 3px rgba(0,0,0,.4))" }}
        >
          <div
            className="velvet absolute inset-0 bg-[#B13A2F]"
            style={{ clipPath: "polygon(0 100%, 50% 42%, 100% 100%)" }}
          />
        </div>
      </div>

      {onOpen && (
      <p
        className={`mt-4 text-center text-[11px] uppercase tracking-[0.3em] text-white/75 transition-opacity duration-500 ${
          open ? "opacity-0" : "opacity-100"
        }`}
        aria-hidden={open}
      >
        chạm để lấy thiệp ra
      </p>
      )}
    </div>
  );
}
