"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { extractSpotifyTrackId } from "@/lib/spotify";
import { useSpotifyController } from "@/lib/useSpotifyController";
import type { PremiumTemplateProps } from "@/components/premium/types";
import { daysBetween, parseLocalDate, splitNames } from "@/components/premium/parts";

/* ------------------------------------------------------------------ content */

type Stat = { label: string; value: string; note: string };

const DEFAULT_STATS: Stat[] = [
  { label: "Tin nhắn đã gửi cho nhau", value: "48.210", note: "trung bình 132 tin mỗi ngày" },
  { label: "Cuộc gọi sau 12 giờ đêm", value: "312", note: "dài nhất 4 tiếng 17 phút" },
  { label: "Món ăn chung nhiều nhất", value: "Lẩu Thái", note: "27 lần, lần nào cũng gọi thêm nấm" },
  { label: "Lần giận nhau", value: "7", note: "và làm lành đủ cả 7" },
];

/**
 * The letter body is read as: lines like "Tin nhắn đã gửi: 48.210 | trung bình 132 tin mỗi ngày"
 * become one stat slide each, everything else is the closing message. So the operator only has
 * to type one text.
 */
function readBody(body: string) {
  const stats: Stat[] = [];
  const message: string[] = [];
  for (const raw of body.split(/\n+/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.length <= 90 ? line.match(/^([^:]{2,40}):\s*(.+)$/) : null;
    if (m) {
      const [value, note = ""] = m[2].split("|").map((s) => s.trim());
      stats.push({ label: m[1].trim(), value, note });
    } else {
      message.push(line);
    }
  }
  return { stats: (stats.length ? stats : DEFAULT_STATS).slice(0, 5), message };
}

const PALETTE = [
  { bg: "#5C1A26", fg: "#FBF6F1", a: "#6B1E2C", b: "#D2AE5C" },
  { bg: "#FBF6F1", fg: "#3D1119", a: "#F3E2D7", b: "#B07C6C" },
  { bg: "#3D1119", fg: "#F3E2D7", a: "#4E1621", b: "#D2AE5C" },
  { bg: "#F3E2D7", fg: "#5C1A26", a: "#E7D9CE", b: "#7D2C39" },
  { bg: "#7D2C39", fg: "#FBF6F1", a: "#8A3443", b: "#E8C9B4" },
];

const INK = "#2A0B12";

const SLIDE_MS = 6500;

function formatDate(d: Date) {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

/* ------------------------------------------------------------------ pieces */

/** Big flat shapes behind each slide; the arrangement changes with the slide index. */
function Shapes({ i, a, b }: { i: number; a: string; b: string }) {
  const ring = (w: string) => `${w} solid ${b}`;
  const layouts: CSSProperties[][] = [
    [
      { width: "86cqw", height: "86cqw", left: "-30cqw", top: "-24cqw", borderRadius: "50%", background: a },
      { width: "52cqw", height: "52cqw", right: "-16cqw", bottom: "10%", borderRadius: "50%", border: ring("0.5cqw") },
    ],
    [
      { width: "70cqw", height: "70cqw", right: "-26cqw", top: "-8cqw", borderRadius: "50%", background: a },
      { width: "34cqw", height: "34cqw", left: "8cqw", bottom: "7%", borderRadius: "50%", border: ring("0.5cqw") },
    ],
    [
      { width: "100cqw", height: "100cqw", left: "-20cqw", bottom: "-62cqw", borderRadius: "50%", background: a },
      { width: "22cqw", height: "22cqw", right: "10cqw", top: "12%", borderRadius: "50%", border: ring("0.5cqw") },
    ],
    [
      { width: "76cqw", height: "76cqw", right: "-30cqw", bottom: "-20cqw", borderRadius: "50%", background: a },
      { width: "60cqw", height: "60cqw", left: "-22cqw", top: "8%", borderRadius: "50%", border: ring("0.4cqw") },
    ],
  ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {layouts[i % layouts.length].map((s, k) => (
        <span
          key={k}
          className="absolute block"
          style={{ ...s, animation: `wrapped-drift ${9 + k * 3}s ${k}s ease-in-out infinite alternate` }}
        />
      ))}
    </div>
  );
}

function Pop({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <div className={className} style={{ animation: `wrapped-pop 0.7s ${delay}ms cubic-bezier(.2,.8,.2,1) both` }}>
      {children}
    </div>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[2.9cqw] font-medium uppercase tracking-[0.32em] opacity-75">{children}</p>;
}

/* ------------------------------------------------------------------ template */

type Slide = { key: string; bg: string; fg: string; auto: boolean; body: ReactNode };

/** A year-in-review for two, told as full-screen story slides, ending on a summary card to screenshot. */
export function WrappedTemplate({
  slug,
  coupleNames,
  startDate,
  theme,
  letterTitle,
  letterBody,
  songTitle,
  songArtist,
  songUrl,
  photos,
  milestones,
  topBar,
}: PremiumTemplateProps) {
  const [to, from] = splitNames(coupleNames);
  const { stats, message } = readBody(letterBody);
  const [index, setIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const press = useRef<{ t: number; x: number } | null>(null);

  const trackId = extractSpotifyTrackId(songUrl);
  const { containerRef: spotifyRef, play: playSong } = useSpotifyController(trackId, "80");

  const now = new Date();
  const year = now.getFullYear();
  const start = parseLocalDate(startDate);
  const yearStart = new Date(year, 0, 1);
  const totalDays = daysBetween(start, now);
  const daysThisYear = daysBetween(start > yearStart ? start : yearStart, now) + 1;

  const moments = [...milestones]
    .filter((m) => m.title)
    .sort((x, y) => (x.date < y.date ? 1 : -1))
    .slice(0, 5);
  const pics = photos.filter((p) => p.type !== "video").slice(0, 6);
  const headline = stats.find((s) => /^\d/.test(s.value)) ?? stats[0];

  /* ---------- slides */
  const slides: Slide[] = [];

  slides.push({
    key: "days",
    ...PALETTE[0],
    auto: true,
    body: (
      <>
        <Shapes i={0} a={PALETTE[0].a} b={PALETTE[0].b} />
        <div className="relative flex h-full flex-col justify-center px-[8cqw]">
          <Pop><Eyebrow>{year} của {to} & {from || "anh"}</Eyebrow></Pop>
          <Pop delay={150}><p className="mt-[4cqw] text-[8cqw] font-voice font-medium leading-[1.18]">Năm nay, mình đã bên nhau</p></Pop>
          <Pop delay={400}>
            <p className="text-[34cqw] font-cormorant font-light italic leading-[0.85]">{daysThisYear}</p>
          </Pop>
          <Pop delay={600}><p className="mt-[3cqw] text-[8cqw] font-voice font-medium">ngày.</p></Pop>
          <Pop delay={900}>
            <p className="mt-[6cqw] max-w-[80%] text-[4cqw] font-medium leading-snug opacity-85">
              Tổng cộng {totalDays.toLocaleString("vi-VN")} ngày, kể từ {formatDate(start)}.
            </p>
          </Pop>
        </div>
      </>
    ),
  });

  slides.push({
    key: "song",
    bg: INK,
    fg: "#F3E2D7",
    auto: true,
    body: (
      <>
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(circle at 50% 36%, #6B1E2C 0%, rgba(107,30,44,0) 62%)" }} />
        <div className="relative flex h-full flex-col items-center px-[8cqw] pt-[22cqw] text-center">
          <Pop><Eyebrow>bài hát của năm</Eyebrow></Pop>
          <Pop delay={200} className="mt-[8cqw]">
            <div
              aria-hidden
              className="relative h-[56cqw] w-[56cqw] rounded-full shadow-2xl"
              style={{
                background: "repeating-radial-gradient(circle, #1a070b 0 1.2cqw, #2c0e15 1.2cqw 1.5cqw)",
                animation: "wrapped-spin 6s linear infinite",
              }}
            >
              <span className="absolute left-1/2 top-1/2 h-[20cqw] w-[20cqw] -translate-x-1/2 -translate-y-1/2 rounded-full" style={{ background: "linear-gradient(135deg,#7D2C39,#D2AE5C)" }} />
              <span className="absolute left-1/2 top-1/2 h-[3cqw] w-[3cqw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2A0B12]" />
            </div>
          </Pop>
          <Pop delay={500}><p className="mt-[8cqw] text-[9cqw] font-voice font-medium leading-[1.18]">{songTitle || "Bài hát của mình"}</p></Pop>
          <Pop delay={650}><p className="mt-[2cqw] text-[4.6cqw] opacity-70">{songArtist}</p></Pop>
          <Pop delay={900}><p className="mt-[5cqw] text-[3.8cqw] opacity-80">Bài mình mở đi mở lại nhiều nhất năm nay.</p></Pop>
        </div>
      </>
    ),
  });

  stats.forEach((s, i) => {
    const p = PALETTE[(i + 1) % PALETTE.length];
    const long = s.value.length > 8;
    slides.push({
      key: `stat-${i}`,
      ...p,
      auto: true,
      body: (
        <>
          <Shapes i={i + 1} a={p.a} b={p.b} />
          <div className="relative flex h-full flex-col justify-center px-[8cqw]">
            <Pop><Eyebrow>con số thứ {i + 1}</Eyebrow></Pop>
            <Pop delay={150}><p className="mt-[3cqw] text-[8cqw] font-voice font-medium leading-[1.18]">{s.label}</p></Pop>
            <Pop delay={420}>
              <p className={`mt-[3cqw] font-cormorant font-light italic leading-[0.9] ${long ? "text-[17cqw]" : "text-[30cqw]"}`}>{s.value}</p>
            </Pop>
            {s.note && (
              <Pop delay={750}><p className="mt-[5cqw] max-w-[85%] text-[4.6cqw] font-medium leading-snug opacity-85">{s.note}</p></Pop>
            )}
          </div>
        </>
      ),
    });
  });

  if (moments.length) {
    const p = PALETTE[2];
    slides.push({
      key: "moments",
      bg: INK,
      fg: "#F3E2D7",
      auto: true,
      body: (
        <div className="relative flex h-full flex-col justify-center px-[8cqw]">
          <Pop><Eyebrow>top khoảnh khắc</Eyebrow></Pop>
          <Pop delay={120}><p className="mt-[2cqw] text-[9cqw] font-voice font-medium leading-[1.18]">Những ngày mình nhớ nhất</p></Pop>
          <ol className="mt-[7cqw] space-y-[4cqw]">
            {moments.map((m, i) => (
              <li key={m.id} className="flex items-baseline gap-[4cqw]" style={{ animation: `wrapped-rise 0.6s ${300 + i * 160}ms both` }}>
                <span className="w-[9cqw] shrink-0 font-cormorant text-[10cqw] font-light italic leading-none" style={{ color: i === 0 ? p.b : "#F3E2D766" }}>{i + 1}</span>
                <span className="min-w-0">
                  <span className="block truncate text-[5.4cqw] font-voice font-medium leading-tight">{m.title}</span>
                  <span className="block text-[3.4cqw] opacity-60">{formatDate(parseLocalDate(m.date))}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      ),
    });
  }

  if (pics.length) {
    const p = PALETTE[4];
    const tilts = [-6, 5, -3, 7, -5, 4];
    slides.push({
      key: "photos",
      ...p,
      auto: true,
      body: (
        <>
          <Shapes i={3} a={p.a} b={p.b} />
          <div className="relative flex h-full flex-col px-[7cqw] pt-[16cqw]">
            <Pop><Eyebrow>trong ảnh</Eyebrow></Pop>
            <Pop delay={120}><p className="mt-[2cqw] text-[9cqw] font-voice font-medium leading-[1.18]">Năm của mình trông như này</p></Pop>
            <div className="mt-[7cqw] grid grid-cols-2 gap-[4cqw]">
              {pics.map((ph, i) => (
                <div
                  key={ph.id}
                  className="aspect-square overflow-hidden rounded-[3cqw] border-[1.6cqw] border-white shadow-xl"
                  style={{ transform: `rotate(${tilts[i]}deg)`, animation: `wrapped-pop 0.6s ${300 + i * 140}ms cubic-bezier(.2,.8,.2,1) both` }}
                >
                  <img src={ph.url} alt="" className="h-full w-full object-cover" draggable={false} />
                </div>
              ))}
            </div>
          </div>
        </>
      ),
    });
  }

  if (message.length || letterTitle) {
    const p = PALETTE[1];
    slides.push({
      key: "message",
      ...p,
      auto: false,
      body: (
        <>
          <Shapes i={2} a={p.a} b={p.b} />
          <div className="relative flex h-full flex-col justify-center px-[8cqw]">
            <Pop><Eyebrow>lời muốn nói</Eyebrow></Pop>
            <Pop delay={120}><p className="mt-[2cqw] text-[10cqw] font-voice font-medium leading-[1.15]">{letterTitle || `Gửi ${to}`}</p></Pop>
            <div className="mt-[6cqw] space-y-[3cqw]">
              {message.slice(0, 6).map((l, i) => (
                <p key={i} className="text-[4.8cqw] font-medium leading-snug" style={{ animation: `wrapped-rise 0.6s ${400 + i * 220}ms both` }}>
                  {l}
                </p>
              ))}
            </div>
            {from && <Pop delay={600 + message.length * 220}><p className="mt-[6cqw] text-[4.4cqw] font-voice font-medium">— {from}</p></Pop>}
          </div>
        </>
      ),
    });
  }

  const accent = theme.accent || "#D2AE5C";
  slides.push({
    key: "summary",
    bg: INK,
    fg: "#F3E2D7",
    auto: false,
    body: (
      <div className="relative flex h-full flex-col items-center justify-center px-[6cqw]">
        <Pop className="w-full">
          <div className="w-full overflow-hidden rounded-[4cqw] border p-[6cqw] text-[#3D1119] shadow-2xl" style={{ backgroundColor: "#FBF6F1", borderColor: accent }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[3.2cqw] font-semibold uppercase tracking-[0.2em] opacity-70">wrapped {year}</p>
                <p className="mt-[1cqw] text-[8cqw] font-voice font-medium leading-[1.15]">{to}{from ? ` & ${from}` : ""}</p>
              </div>
              <span aria-hidden className="text-[7cqw] leading-none" style={{ color: accent }}>♥</span>
            </div>
            <div className="mt-[6cqw] grid grid-cols-2 gap-x-[4cqw] gap-y-[5cqw]">
              <div>
                <p className="text-[3cqw] font-semibold uppercase tracking-[0.12em] opacity-65">bên nhau</p>
                <p className="text-[11cqw] font-cormorant font-light italic leading-none">{totalDays.toLocaleString("vi-VN")}</p>
                <p className="text-[3.2cqw] font-medium">ngày</p>
              </div>
              <div>
                <p className="text-[3cqw] font-semibold uppercase tracking-[0.12em] opacity-65">{headline.label}</p>
                <p className="break-words font-cormorant text-[8cqw] font-light italic leading-none">{headline.value}</p>
              </div>
              <div className="col-span-2">
                <p className="text-[3cqw] font-semibold uppercase tracking-[0.12em] opacity-65">bài hát của năm</p>
                <p className="truncate text-[5.6cqw] font-voice font-medium leading-tight">{songTitle || "—"}</p>
                <p className="truncate text-[3.4cqw] font-medium opacity-75">{songArtist}</p>
              </div>
              {moments[0] && (
                <div className="col-span-2">
                  <p className="text-[3cqw] font-semibold uppercase tracking-[0.12em] opacity-65">khoảnh khắc số 1</p>
                  <p className="truncate text-[5.6cqw] font-voice font-medium leading-tight">{moments[0].title}</p>
                </div>
              )}
            </div>
            <p className="mt-[6cqw] border-t border-[#3D1119]/15 font-cormorant text-[4cqw] italic pt-[3cqw] opacity-80">
              Năm sau mình làm tiếp nhé.
            </p>
          </div>
        </Pop>
        <Pop delay={400}>
          <p className="mt-[5cqw] text-center text-[3.4cqw] opacity-60">chụp màn hình để giữ lại tấm thẻ này</p>
        </Pop>
        <Pop delay={550}>
          <button
            type="button"
            data-no-nav
            onClick={() => setIndex(0)}
            className="mt-[4cqw] min-h-[44px] rounded-full border border-[#F3E2D7]/35 px-[7cqw] text-[3.8cqw] font-semibold"
          >
            xem lại từ đầu
          </button>
        </Pop>
      </div>
    ),
  });

  const slide = slides[Math.min(index, slides.length - 1)];
  const songIndex = slides.findIndex((s) => s.key === "song");

  function go(delta: number) {
    setIndex((i) => Math.max(0, Math.min(slides.length - 1, i + delta)));
  }

  const last = slides.length - 1;
  useEffect(() => {
    if (!started) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === " ") setIndex((i) => Math.min(last, i + 1));
      if (e.key === "ArrowLeft") setIndex((i) => Math.max(0, i - 1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started, last]);

  function begin() {
    setStarted(true);
    playSong();
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if ((e.target as HTMLElement).closest("[data-no-nav]")) return;
    press.current = { t: e.timeStamp, x: e.clientX };
    setPaused(true);
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const p = press.current;
    press.current = null;
    setPaused(false);
    if (!p || e.timeStamp - p.t > 300) return; // a long press only pauses
    const box = e.currentTarget.getBoundingClientRect();
    go(p.x - box.left < box.width * 0.3 ? -1 : 1);
  }

  return (
    <main className="relative flex min-h-dvh flex-col bg-[#1E080D] font-sans text-[#FBF6F1]">
      {topBar}

      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden"
        onClick={(e) => {
          // wide screens: clicking the coloured sides moves too
          if (!started || e.target !== e.currentTarget) return;
          go(e.clientX < window.innerWidth / 2 ? -1 : 1);
        }}
      >
        {/* wide screens: the slide colour washes the sides */}
        <div aria-hidden className="pointer-events-none absolute inset-0 transition-colors duration-700" style={{ backgroundColor: started ? slide.bg : INK, opacity: 0.4 }} />

        <div
          className="relative h-dvh max-h-[100dvh] w-full max-w-[min(100vw,calc(100dvh*9/16))] select-none overflow-hidden sm:rounded-[28px] sm:shadow-2xl"
          style={{ containerType: "inline-size" }}
        >
          {!started ? (
            <div className="absolute inset-0 flex flex-col text-[#FBF6F1]" style={{ background: "radial-gradient(120% 80% at 50% 30%, #6B1E2C 0%, #3D1119 55%, #2A0B12 100%)" }}>
              <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
                <span className="absolute block h-[80cqw] w-[80cqw] rounded-full" style={{ left: "-30cqw", top: "-20cqw", background: "#7D2C39", opacity: 0.55, animation: "wrapped-drift 10s ease-in-out infinite alternate" }} />
                <span className="absolute block h-[60cqw] w-[60cqw] rounded-full" style={{ right: "-24cqw", top: "34%", border: "0.4cqw solid #D2AE5C", animation: "wrapped-drift 12s 1s ease-in-out infinite alternate" }} />
                <span className="absolute block h-[70cqw] w-[70cqw]" style={{ left: "-10cqw", bottom: "-30cqw", background: "#5C1A26", borderRadius: "50%", animation: "wrapped-drift 14s 2s ease-in-out infinite alternate" }} />
              </div>
              <div className="relative flex flex-1 flex-col justify-center px-[8cqw]">
                <Pop><p className="text-[3cqw] font-medium uppercase tracking-[0.36em]" style={{ color: "#D2AE5C" }}>wrapped · bản cặp đôi</p></Pop>
                <Pop delay={150}>
                  <p className="mt-[2cqw] text-[31cqw] font-cormorant font-light italic leading-[0.85]">{year}</p>
                </Pop>
                <Pop delay={350}>
                  <p className="mt-[4cqw] text-[9cqw] font-voice font-medium leading-[1.15]">
                    Năm của {to}
                    {from ? ` & ${from}` : ""}
                  </p>
                </Pop>
                <Pop delay={550}><p className="mt-[3cqw] max-w-[80%] text-[4.2cqw] font-medium opacity-80">Một năm yêu nhau, gói gọn trong vài con số.</p></Pop>
              </div>
              <div className="relative flex justify-center pb-[12cqw]">
                <button
                  type="button"
                  onClick={begin}
                  className="min-h-[52px] rounded-full px-[12cqw] text-[3.6cqw] font-medium uppercase tracking-[0.24em] text-[#2A0B12] transition-transform hover:scale-105" style={{ backgroundColor: "#D2AE5C", animation: "wrapped-pop 0.7s 800ms cubic-bezier(.2,.8,.2,1) both" }}
                >
                  bắt đầu
                </button>
              </div>
            </div>
          ) : (
            <div
              className="absolute inset-0 cursor-pointer touch-manipulation transition-colors duration-500"
              style={{ backgroundColor: slide.bg, color: slide.fg }}
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => {
                press.current = null;
                setPaused(false);
              }}
            >
              <div key={slide.key} className="absolute inset-0">
                {slide.body}
              </div>

              {/* progress */}
              <div className="absolute inset-x-[4cqw] top-[3cqw] z-10 flex gap-[1.2cqw]" aria-hidden>
                {slides.map((s, i) => (
                  <span key={s.key} className="h-[3px] flex-1 overflow-hidden rounded-full" style={{ backgroundColor: `${slide.fg}40` }}>
                    {i < index && <span className="block h-full w-full" style={{ backgroundColor: slide.fg }} />}
                    {i === index && (
                      <span
                        key={`${s.key}-${index}`}
                        className="block h-full"
                        style={{
                          backgroundColor: slide.fg,
                          width: s.auto ? undefined : "100%",
                          animation: s.auto ? `wrapped-bar ${SLIDE_MS}ms linear both` : undefined,
                          animationPlayState: paused ? "paused" : "running",
                        }}
                        onAnimationEnd={() => go(1)}
                      />
                    )}
                  </span>
                ))}
              </div>
              <p className="absolute left-[4cqw] top-[6cqw] z-10 text-[3cqw] font-semibold uppercase tracking-[0.2em] opacity-70">
                wrapped {year}
              </p>
              <p className="sr-only" aria-live="polite">
                Trang {index + 1} trên {slides.length}. Chạm bên phải để sang trang, bên trái để quay lại.
              </p>
            </div>
          )}

          {/* Always mounted so the Spotify player keeps one container; shown on the song slide. */}
          {trackId && (
            <div
              data-no-nav
              className="absolute inset-x-[6cqw] bottom-[6cqw] z-20 overflow-hidden rounded-xl transition-opacity duration-500"
              style={{
                opacity: started && index === songIndex ? 1 : 0,
                pointerEvents: started && index === songIndex ? "auto" : "none",
              }}
            >
              <div ref={spotifyRef} />
            </div>
          )}

          {started && (
            <div className="absolute bottom-[3cqw] left-0 right-0 z-10 hidden justify-between px-[3cqw] sm:flex" data-no-nav>
              <button type="button" onClick={() => go(-1)} aria-label="Trang trước" className="h-11 w-11 rounded-full bg-[#2A0B12]/30 text-lg text-[#FBF6F1] backdrop-blur" style={{ visibility: index === 0 ? "hidden" : "visible" }}>
                ‹
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Trang sau" className="h-11 w-11 rounded-full bg-[#2A0B12]/30 text-lg text-[#FBF6F1] backdrop-blur" style={{ visibility: index === slides.length - 1 ? "hidden" : "visible" }}>
                ›
              </button>
            </div>
          )}
        </div>
      </div>

      {slug && (
        <Link
          href={`/site/${slug}/manage`}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#6B1E2C] px-4 py-2.5 text-xs text-white shadow-lg transition-opacity hover:opacity-90"
        >
          ✎ chỉnh sửa
        </Link>
      )}
    </main>
  );
}
