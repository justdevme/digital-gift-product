"use client";
/* eslint-disable @next/next/no-img-element */

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import { Reveal } from "@/components/Reveal";
import type { Milestone } from "@/lib/types";

/* ------------------------------------------------------------------ helpers */

/** "YYYY-MM-DD" as local midnight; `new Date(str)` would read it as UTC midnight. */
export function parseLocalDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : new Date(value);
}

export function daysBetween(from: Date, to: Date) {
  const today = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.max(0, Math.round((today.getTime() - from.getTime()) / 86_400_000));
}

/** "An & Minh" -> ["An", "Minh"]. The first name is the person the gift is for. */
export function splitNames(coupleNames: string): [string, string] {
  const parts = coupleNames
    .split(/\s*[&+]\s*|\s+và\s+/i)
    .map((s) => s.trim())
    .filter(Boolean);
  return [parts[0] ?? coupleNames, parts[1] ?? ""];
}

/* ------------------------------------------------------------------ intro */

/**
 * State for a full-screen opening scene. When `rememberKey` is set the scene plays once per
 * browser tab session, so coming back from the editor does not replay it.
 */
export function useIntro(rememberKey?: string) {
  const [phase, setPhase] = useState<"on" | "leaving" | "done">("on");
  const timer = useRef<number | undefined>(undefined);

  // Server snapshot is "not seen", so SSR always renders the scene.
  const seen = useSyncExternalStore(
    () => () => {},
    () => {
      if (!rememberKey) return false;
      try {
        return sessionStorage.getItem(rememberKey) === "1";
      } catch {
        return false;
      }
    },
    () => false
  );
  const visible = phase !== "done" && !seen;

  useEffect(() => {
    if (!visible) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [visible]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const close = useCallback(() => {
    setPhase("leaving");
    timer.current = window.setTimeout(() => {
      if (rememberKey) {
        try {
          sessionStorage.setItem(rememberKey, "1");
        } catch {
          /* private mode: just replay next time */
        }
      }
      setPhase("done");
      window.scrollTo(0, 0);
    }, 800);
  }, [rememberKey]);

  return { visible, leaving: phase === "leaving", close };
}

export function IntroOverlay({
  visible,
  leaving,
  children,
}: {
  visible: boolean;
  leaving: boolean;
  children: ReactNode;
}) {
  if (!visible) return null;
  return (
    <div
      className={`fixed inset-0 z-[60] transition-opacity duration-700 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {children}
    </div>
  );
}

/**
 * A portrait painting shown at full height, centred. Overlays are positioned in percentages of the
 * painting and sized in `cqw`, so they stay glued to it on any screen. Side bands on wide screens
 * are filled with a blurred copy of the same image.
 */
export function Art({
  src,
  ratio,
  alt,
  background = "#000",
  className = "",
  children,
}: {
  src: string;
  /** width / height of the image */
  ratio: number;
  alt: string;
  background?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`relative h-dvh w-full overflow-hidden ${className}`} style={{ background }}>
      <img
        src={src}
        alt=""
        aria-hidden
        draggable={false}
        className="absolute inset-0 h-full w-full scale-125 object-cover opacity-70 blur-2xl"
      />
      <div
        className="absolute left-1/2 top-0 h-full -translate-x-1/2"
        style={{ aspectRatio: String(ratio), containerType: "inline-size" }}
      >
        <img src={src} alt={alt} draggable={false} className="absolute inset-0 h-full w-full select-none" />
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ music */

export function SongPanel({
  trackId,
  containerRef,
  opened,
  title,
  artist,
  accent,
  hint = "mở quà ở trên để nghe cùng lúc",
}: {
  trackId: string | null;
  containerRef: RefObject<HTMLDivElement | null>;
  opened: boolean;
  title: string;
  artist: string;
  accent: string;
  hint?: string;
}) {
  return (
    <div className="mx-auto max-w-xl">
      {trackId && (
        <div ref={containerRef} className="overflow-hidden rounded-2xl" style={{ display: opened ? "block" : "none" }} />
      )}
      {(!opened || !trackId) && (
        <div className="flex items-center gap-4 rounded-2xl border border-white/15 bg-white/5 px-5 py-4 backdrop-blur">
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-[#1a1208]"
            style={{ backgroundColor: accent }}
            aria-hidden
          >
            ♪
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{title || "chưa có bài hát"}</p>
            <p className="truncate text-xs opacity-65">
              {artist}
              {trackId ? ` · ${hint}` : ""}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ pieces */

const CONFETTI_COLORS = ["#E9CF8E", "#B8913F", "#F6E3A8", "#EFC4BD", "#FFFFFF"];

/** Deterministic confetti, so server and client render the same thing. */
export function Confetti({ count = 36, colors = CONFETTI_COLORS }: { count?: number; colors?: string[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: count }, (_, i) => {
        const left = (i * 37 + 11) % 100;
        const delay = (i % 9) * 0.18;
        const dur = 3.2 + (i % 5) * 0.55;
        const style = {
          left: `${left}%`,
          top: 0,
          width: i % 3 === 0 ? 5 : 3,
          height: 10 + (i % 4) * 4,
          background: colors[i % colors.length],
          borderRadius: 2,
          animation: `confetti-fall ${dur}s ${delay}s cubic-bezier(.3,.6,.4,1) both`,
          "--cx": `${((i % 7) - 3) * 22}px`,
          "--cr": `${360 + (i % 5) * 120}deg`,
        } as CSSProperties;
        return <span key={i} className="absolute" style={style} />;
      })}
    </div>
  );
}

/** A few drifting specks of gold, for dark scenes. */
export function Dust({ count = 18, color = "#E9CF8E" }: { count?: number; color?: string }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${(i * 71 + 5) % 98}%`,
            top: `${(i * 113 + 9) % 94}%`,
            width: i % 4 === 0 ? 3 : 2,
            height: i % 4 === 0 ? 3 : 2,
            background: color,
            animation: `dust-float ${5 + (i % 5)}s ${(i % 7) * 0.6}s ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}

export function SectionHead({
  eyebrow,
  title,
  accent,
  dark = true,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  dark?: boolean;
}) {
  return (
    <div className="mb-10 text-center">
      <p className="mb-3 text-[11px] uppercase tracking-[0.4em]" style={{ color: accent }}>
        {eyebrow}
      </p>
      <h2
        className={`font-cormorant text-3xl font-light italic leading-tight sm:text-5xl ${
          dark ? "text-white" : "text-[#2b211c]"
        }`}
      >
        {title}
      </h2>
    </div>
  );
}

export function LetterCard({
  title,
  body,
  signature,
  accent,
  className = "",
}: {
  title: string;
  body: string;
  signature?: string;
  accent: string;
  className?: string;
}) {
  const paragraphs = body.split(/\n+/).filter((p) => p.trim());
  return (
    <div
      className={`mx-auto max-w-xl rounded-sm bg-[#FBF7F0] px-7 py-10 text-[#2b211c] shadow-[0_40px_70px_-40px_rgba(0,0,0,0.6)] sm:px-12 sm:py-14 ${className}`}
    >
      <p className="font-cormorant text-3xl italic sm:text-4xl" style={{ color: accent }}>
        {title}
      </p>
      <div className="mt-6 space-y-4 font-cormorant text-xl leading-[1.7] sm:text-[22px]">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      {signature && (
        <p className="mt-8 text-right font-cormorant text-xl italic" style={{ color: accent }}>
          — {signature}
        </p>
      )}
    </div>
  );
}

export function PremiumTimeline({
  milestones,
  accent,
  dark = true,
}: {
  milestones: Milestone[];
  accent: string;
  dark?: boolean;
}) {
  const sorted = [...milestones].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length === 0) {
    return <p className="text-center text-sm italic opacity-50">chưa có mốc kỷ niệm nào.</p>;
  }
  return (
    <ol className="mx-auto max-w-xl border-l pl-7" style={{ borderColor: `${accent}66` }}>
      {sorted.map((m, i) => (
        <li key={m.id} className="relative pb-10 last:pb-0">
          <Reveal delay={i * 70}>
            <span
              aria-hidden
              className="absolute -left-[35px] top-1.5 h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: accent, boxShadow: `0 0 0 4px ${accent}33` }}
            />
            <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: accent }}>
              {parseLocalDate(m.date).toLocaleDateString("vi-VN")}
            </p>
            <p className={`mt-1 font-cormorant text-2xl ${dark ? "text-white" : "text-[#2b211c]"}`}>{m.title}</p>
            {m.description && (
              <p className={`mt-1 text-sm leading-relaxed ${dark ? "text-white/70" : "text-[#2b211c]/70"}`}>
                {m.description}
              </p>
            )}
            {m.videoUrl && (
              <video
                src={m.videoUrl}
                controls
                playsInline
                preload="metadata"
                className="mt-3 w-full max-w-sm rounded-lg bg-black shadow-lg"
              />
            )}
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export function GoldButton({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[52px] rounded-full bg-gradient-to-r from-[#B88E3C] via-[#F3DC9B] to-[#B88E3C] px-8 text-[13px] font-medium uppercase tracking-[0.22em] text-[#1c1408] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.7)] transition-transform active:scale-95 ${className}`}
    >
      {children}
    </button>
  );
}
