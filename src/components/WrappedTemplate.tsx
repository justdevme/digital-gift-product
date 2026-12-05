"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { extractSpotifyTrackId } from "@/lib/spotify";
import { useSpotifyController } from "@/lib/useSpotifyController";
import type { PremiumTemplateProps } from "@/components/premium/types";
import { Confetti, daysBetween, parseLocalDate, splitNames } from "@/components/premium/parts";
import {
  CountUp,
  Equalizer,
  FloatingNotes,
  MonthsFill,
  RisingHearts,
  StatIllustration,
  Stars,
} from "@/components/wrapped/Illustrations";

/* ------------------------------------------------------------------ palette */

const BG = "#0E0609";
const ROSE = "#F6BFCB";
const BLUSH = "#F7D9DF";
const PINK = "#E8577A";
const CHAMPAGNE = "#EBC98F";

const glow: CSSProperties = {
  color: "#FAD3DB",
  textShadow: "0 0 3cqw rgba(232,87,122,.85), 0 0 10cqw rgba(200,16,46,.6)",
};

/* ------------------------------------------------------------------ content */

type Stat = { label: string; value: string; note: string };

const DEFAULT_STATS: Stat[] = [
  { label: "Tin nhắn đã gửi cho nhau", value: "48.210", note: "trung bình 132 tin mỗi ngày" },
  { label: "Cuộc gọi sau 12 giờ đêm", value: "312", note: "dài nhất 4 tiếng 17 phút" },
  { label: "Món ăn chung nhiều nhất", value: "Lẩu Thái", note: "27 lần, lần nào cũng gọi thêm nấm" },
  { label: "Lần giận nhau", value: "7", note: "và làm lành đủ cả 7" },
];

const PERSONALITY = /kiểu cặp đôi|cặp đôi kiểu|tính cách/i;

/**
 * The letter body is read as: lines like "Tin nhắn đã gửi: 48.210 | trung bình 132 tin mỗi ngày"
 * become one stat slide each; a "Kiểu cặp đôi: ... | a; b; c" line becomes the personality slide;
 * everything else is the closing message. So the operator only has to type one text.
 */
function readBody(body: string) {
  const stats: Stat[] = [];
  const message: string[] = [];
  let personality: Stat | null = null;
  for (const raw of body.split(/\n+/)) {
    const line = raw.trim();
    if (!line) continue;
    const m = line.length <= 160 ? line.match(/^([^:]{2,40}):\s*(.+)$/) : null;
    if (m) {
      const [value, ...rest] = m[2].split("|").map((s) => s.trim());
      const stat = { label: m[1].trim(), value, note: rest.join(" | ") };
      if (PERSONALITY.test(stat.label)) personality = stat;
      else stats.push(stat);
    } else {
      message.push(line);
    }
  }
  return { stats: (stats.length ? stats : DEFAULT_STATS).slice(0, 5), personality, message };
}

const SLIDE_MS = 7000;

function formatDate(d: Date) {
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

/* ------------------------------------------------------------------ pieces */

type AuroraKind = "top" | "rings" | "corner" | "split" | "bottom";

/** Soft blurred light, the backdrop of every slide. */
function Aurora({ kind }: { kind: AuroraKind }) {
  const blob = (style: CSSProperties, k: number) => (
    <span
      key={k}
      className="absolute block rounded-[50%]"
      style={{ filter: "blur(5cqw)", animation: `wrapped-aurora ${11 + k * 3}s ${k}s ease-in-out infinite alternate`, ...style }}
    />
  );
  const warm = `radial-gradient(closest-side, #FBE6D3 0%, ${ROSE} 22%, ${PINK} 45%, #C8102E 68%, rgba(110,15,36,0) 100%)`;
  const deep = "radial-gradient(closest-side, rgba(200,16,46,.85) 0%, rgba(122,16,40,.55) 50%, rgba(110,15,36,0) 100%)";
  const ring = `radial-gradient(closest-side, #FCEBDD 0%, ${ROSE} 18%, rgba(232,87,122,.15) 36%, ${PINK} 52%, rgba(200,16,46,.7) 64%, rgba(110,15,36,0) 100%)`;

  let blobs: ReactNode[] = [];
  if (kind === "top") blobs = [blob({ width: "150cqw", height: "70cqw", left: "-25cqw", top: "-38cqw", background: warm }, 0)];
  if (kind === "rings")
    blobs = [
      blob({ width: "140cqw", height: "56cqw", left: "-20cqw", top: "-16cqw", background: ring }, 0),
      blob({ width: "80cqw", height: "32cqw", left: "10cqw", top: "22cqw", background: ring }, 1),
      blob({ width: "40cqw", height: "16cqw", left: "30cqw", top: "50cqw", background: ring, opacity: 0.7 }, 2),
    ];
  if (kind === "corner")
    blobs = [
      blob({ width: "90cqw", height: "60cqw", left: "-40cqw", top: "-30cqw", background: warm }, 0),
      blob({ width: "90cqw", height: "50cqw", right: "-50cqw", top: "-26cqw", background: deep }, 1),
    ];
  if (kind === "split")
    blobs = [
      blob({ width: "110cqw", height: "55cqw", right: "-40cqw", top: "-18cqw", background: warm }, 0),
      blob({ width: "70cqw", height: "90cqw", left: "-46cqw", top: "40%", background: deep }, 1),
      blob({ width: "90cqw", height: "60cqw", left: "-30cqw", bottom: "-36cqw", background: deep }, 2),
    ];
  if (kind === "bottom")
    blobs = [
      blob({ width: "140cqw", height: "60cqw", left: "-20cqw", bottom: "-36cqw", background: warm, opacity: 0.85 }, 0),
      blob({ width: "80cqw", height: "50cqw", right: "-40cqw", top: "-20cqw", background: deep }, 1),
    ];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {blobs}
    </div>
  );
}

/** The brand mark: a crimson heart sticker with two little eyes. */
function HeartMark({ size, className = "", style }: { size: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 64 58" aria-hidden className={`block ${className}`} style={{ width: size, ...style }}>
      <path
        d="M32 54 8.5 31.6A15.5 15.5 0 0 1 32 11.4a15.5 15.5 0 0 1 23.5 20.2Z"
        fill="#C8102E"
        stroke="#FFF6F7"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <rect x="25" y="22" width="5" height="11" rx="2.5" fill="#FFF6F7" />
      <rect x="35" y="22" width="5" height="11" rx="2.5" fill="#FFF6F7" />
    </svg>
  );
}

function Header({ year }: { year: number }) {
  return (
    <div className="absolute inset-x-[7cqw] top-[8cqw] z-10 flex items-center justify-between">
      <span className="flex items-center gap-[1.6cqw]">
        <HeartMark size="6.4cqw" />
        <span className="text-[4.4cqw] font-extrabold tracking-[-0.02em] text-white">đắm say</span>
      </span>
      <span className="text-[3.4cqw] font-bold text-white">{year} Wrapped</span>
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

const ICONS: Record<string, ReactNode> = {
  heart: <path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20Z" />,
  star: <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z" />,
  camera: (
    <>
      <path d="M4 8.5h3.2l1.8-2.5h6l1.8 2.5H20V19H4Z" />
      <circle cx="12" cy="13.5" r="3.3" />
    </>
  ),
  home: <path d="M4.5 11 12 4.5l7.5 6.5v8.5h-5v-5.5h-5v5.5h-5Z" />,
  gift: (
    <>
      <path d="M4.5 11h15v8.5h-15ZM3.5 7.5h17V11h-17ZM12 7.5v12" />
      <path d="M12 7.5c-1.5-3.5-5.5-3-4.6-.6M12 7.5c1.5-3.5 5.5-3 4.6-.6" />
    </>
  ),
  plane: <path d="m3.5 12.5 16.5-7-4.8 14-3.6-5.6Zm8.1 1.4L20 5.5" />,
  paw: (
    <>
      <circle cx="7" cy="10" r="1.8" />
      <circle cx="10.5" cy="6.8" r="1.8" />
      <circle cx="14.5" cy="6.8" r="1.8" />
      <circle cx="18" cy="10" r="1.8" />
      <path d="M12.5 11.5c3 0 5 4.5 3.5 6.3-1.2 1.4-2.3.2-3.5.2s-2.3 1.2-3.5-.2c-1.5-1.8.5-6.3 3.5-6.3Z" />
    </>
  ),
};

function iconFor(title: string, i: number) {
  const t = title.toLowerCase();
  if (/nhà|gia đình|ra mắt/.test(t)) return "home";
  if (/ảnh|chụp|kỷ niệm/.test(t)) return "camera";
  if (/quà|sinh nhật|giáng sinh|noel/.test(t)) return "gift";
  if (/biển|đi |du lịch|chuyến|bay/.test(t)) return "plane";
  if (/mèo|chó|cún|thú/.test(t)) return "paw";
  if (/valentine|yêu|tình|hôn/.test(t)) return "heart";
  return ["heart", "star", "camera", "gift", "home"][i % 5];
}

/* ------------------------------------------------------------------ template */

type Slide = { key: string; auto: boolean; body: ReactNode };

/** A year-in-review for two, told as full-screen story slides, ending on a summary card to screenshot. */
export function WrappedTemplate({
  slug,
  coupleNames,
  startDate,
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
  const { stats, personality, message } = readBody(letterBody);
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
  const names = `${to}${from ? ` & ${from}` : ""}`;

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
    auto: true,
    body: (
      <>
        <Aurora kind="rings" />
        <MonthsFill fg={BLUSH} accent={PINK} from={start > yearStart ? start.getMonth() : 0} month={now.getMonth()} />
        <div className="relative flex h-full flex-col items-center justify-center px-[8cqw] pb-[30cqw] pt-[30cqw] text-center">
          <Pop><p className="text-[6.6cqw] font-extrabold leading-[1.15] tracking-[-0.02em]" style={{ color: ROSE }}>Năm nay, hai mình đã bên nhau</p></Pop>
          <Pop delay={350}>
            <p className="my-[3cqw] text-[36cqw] font-extrabold leading-[0.95] tracking-[-0.05em]" style={glow}>
              <CountUp value={daysThisYear} delay={500} />
            </p>
          </Pop>
          <Pop delay={700}><p className="text-[6.6cqw] font-extrabold leading-[1.2] tracking-[-0.02em]" style={{ color: ROSE }}>ngày, và chưa ngày nào thấy đủ.</p></Pop>
          <Pop delay={1000}>
            <p className="mt-[4cqw] text-[3.6cqw] font-medium text-white/60">
              Tổng cộng {totalDays.toLocaleString("vi-VN")} ngày, kể từ {formatDate(start)}
            </p>
          </Pop>
        </div>
      </>
    ),
  });

  slides.push({
    key: "song",
    auto: true,
    body: (
      <>
        <Aurora kind="top" />
        <FloatingNotes color={CHAMPAGNE} />
        <div className="relative flex h-full flex-col items-center px-[8cqw] pt-[26cqw] text-center">
          <Pop><p className="text-[7cqw] font-extrabold tracking-[-0.02em] text-white" style={{ textShadow: "0 0 4cqw rgba(0,0,0,.3)" }}>Bài hát của năm</p></Pop>
          <Pop delay={200} className="mt-[7cqw]">
            <div
              className="relative h-[58cqw] w-[58cqw] rounded-full p-[3cqw]"
              style={{ background: "#160A0E", border: `0.5cqw solid ${BLUSH}`, boxShadow: `0 0 8cqw rgba(232,87,122,.65), inset 0 0 4cqw rgba(232,87,122,.25)` }}
            >
              <div
                aria-hidden
                className="relative h-full w-full rounded-full"
                style={{ background: "repeating-radial-gradient(circle, #1b090e 0 1.1cqw, #2b0d16 1.1cqw 1.4cqw)", animation: "wrapped-spin 6s linear infinite" }}
              >
                <span className="absolute left-1/2 top-1/2 flex h-[20cqw] w-[20cqw] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full" style={{ background: `linear-gradient(135deg, #C8102E, ${PINK} 55%, ${CHAMPAGNE})` }}>
                  <span className="h-[3cqw] w-[3cqw] rounded-full" style={{ background: BG }} />
                </span>
              </div>
            </div>
          </Pop>
          <Pop delay={500}><p className="mt-[8cqw] text-[8.4cqw] font-extrabold leading-[1.1] tracking-[-0.02em] text-white">{songTitle || "Bài hát của mình"}</p></Pop>
          <Pop delay={650}><p className="mt-[1.6cqw] text-[4.6cqw] font-bold" style={{ color: ROSE }}>{songArtist}</p></Pop>
          <Pop delay={800}><Equalizer color={PINK} /></Pop>
        </div>
      </>
    ),
  });

  const statAuroras: AuroraKind[] = ["rings", "top", "corner", "split", "top"];
  stats.forEach((s, i) => {
    const long = s.value.length > 8;
    slides.push({
      key: `stat-${i}`,
      auto: true,
      body: (
        <>
          <Aurora kind={statAuroras[i % statAuroras.length]} />
          <StatIllustration label={s.label} fg={BLUSH} accent={PINK} />
          <div className="relative flex h-full flex-col items-center px-[8cqw] pt-[46cqw] text-center">
            <Pop><p className="text-[6.6cqw] font-extrabold leading-[1.15] tracking-[-0.02em]" style={{ color: ROSE }}>{s.label}</p></Pop>
            <Pop delay={350}>
              <p className={`my-[3cqw] font-extrabold leading-[0.95] tracking-[-0.05em] ${long ? "text-[17cqw]" : "text-[30cqw]"}`} style={glow}>
                <CountUp value={s.value} delay={500} />
              </p>
            </Pop>
            {s.note && (
              <Pop delay={750}><p className="max-w-[90%] text-[5cqw] font-bold leading-snug" style={{ color: ROSE }}>{s.note}</p></Pop>
            )}
          </div>
        </>
      ),
    });
  });

  if (personality) {
    const [first, second] = personality.value.split(/\s*&\s*/);
    const pills = personality.note.split(/\s*;\s*/).filter(Boolean).slice(0, 4);
    slides.push({
      key: "personality",
      auto: true,
      body: (
        <>
          <Aurora kind="top" />
          <Aurora kind="bottom" />
          <div className="relative flex h-full flex-col items-center px-[8cqw] pt-[24cqw] text-center">
            <Pop><p className="text-[5.6cqw] font-extrabold text-white" style={{ textShadow: "0 0 3cqw rgba(0,0,0,.35)" }}>{personality.label}</p></Pop>
            <Pop delay={200} className="mt-[5cqw]">
              <div className="flex h-[38cqw] w-[38cqw] items-center justify-center rounded-full" style={{ background: "#160A0E", border: `0.4cqw solid ${BLUSH}`, boxShadow: "0 0 9cqw rgba(232,87,122,.7)" }}>
                <HeartMark size="22cqw" style={{ animation: "wrapped-beat 1.4s 1.2s ease-in-out infinite" }} />
              </div>
            </Pop>
            <Pop delay={450}>
              <p className="mt-[7cqw] text-[10cqw] font-extrabold leading-[1.02] tracking-[-0.03em] text-white">{first}</p>
              {second && <p className="text-[10cqw] font-extrabold leading-[1.05] tracking-[-0.03em]" style={{ color: ROSE }}>&amp; {second}</p>}
            </Pop>
            <div className="mt-[7cqw] flex w-full flex-col gap-[2.6cqw]">
              {pills.map((p, i) => (
                <p
                  key={i}
                  className="rounded-full border border-white/25 px-[4cqw] py-[2.6cqw] text-[4cqw] font-bold text-white backdrop-blur"
                  style={{ background: "linear-gradient(90deg, rgba(232,87,122,.22), rgba(255,255,255,.06), rgba(232,87,122,.22))", animation: `wrapped-rise 0.6s ${800 + i * 200}ms both` }}
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        </>
      ),
    });
  }

  if (moments.length) {
    slides.push({
      key: "moments",
      auto: true,
      body: (
        <>
          <Aurora kind="corner" />
          <Stars color={CHAMPAGNE} count={7} area="inset-x-0 top-0 h-[20%]" />
          <div className="relative flex h-full flex-col px-[7cqw] pt-[26cqw]">
            <Pop><p className="text-center text-[8.4cqw] font-extrabold leading-[1.08] tracking-[-0.03em]" style={{ color: ROSE }}>Những ngày mình nhớ nhất năm nay</p></Pop>
            <ol className="mt-[8cqw] space-y-[3cqw]">
              {moments.map((m, i) => (
                <li key={m.id} className="flex items-center gap-[4cqw]" style={{ animation: `wrapped-rise 0.6s ${350 + i * 170}ms both` }}>
                  <span className="w-[6cqw] shrink-0 text-[7.4cqw] font-light leading-none" style={{ color: ROSE }}>{i + 1}</span>
                  <span className="flex h-[16cqw] w-[16cqw] shrink-0 items-center justify-center" style={{ backgroundColor: i % 2 ? BLUSH : "#FFFFFF" }}>
                    <svg viewBox="0 0 24 24" className="block h-[8cqw] w-[8cqw]" fill="none" stroke="#A3112E" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                      {ICONS[iconFor(m.title, i)]}
                    </svg>
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[5.2cqw] font-extrabold leading-tight text-white">{m.title}</span>
                    <span className="mt-[0.8cqw] block text-[3.6cqw] font-medium" style={{ color: ROSE }}>{formatDate(parseLocalDate(m.date))}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </>
      ),
    });
  }

  if (pics.length) {
    const tilts = [-5, 4, -3, 6, -4, 3];
    slides.push({
      key: "photos",
      auto: true,
      body: (
        <>
          <Aurora kind="split" />
          <div className="relative flex h-full flex-col px-[7cqw] pt-[26cqw]">
            <Pop><p className="text-center text-[8.4cqw] font-extrabold leading-[1.08] tracking-[-0.03em]" style={{ color: ROSE }}>Năm của mình trông như này</p></Pop>
            <div className="mt-[7cqw] grid grid-cols-2 gap-[4cqw]">
              {pics.map((ph, i) => (
                <div
                  key={ph.id}
                  className="aspect-square overflow-hidden rounded-[3cqw] border-[1.2cqw] shadow-xl"
                  style={{ borderColor: BLUSH, transform: `rotate(${tilts[i]}deg)`, boxShadow: "0 0 6cqw rgba(232,87,122,.35)", animation: `wrapped-pop 0.6s ${300 + i * 140}ms cubic-bezier(.2,.8,.2,1) both` }}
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
    slides.push({
      key: "message",
      auto: false,
      body: (
        <>
          <Aurora kind="bottom" />
          <RisingHearts color={PINK} />
          <div className="relative flex h-full flex-col justify-center px-[8cqw] pb-[20cqw] pt-[24cqw]">
            <Pop><p className="text-[4cqw] font-bold" style={{ color: ROSE }}>Lời muốn nói</p></Pop>
            <Pop delay={120}><p className="mt-[2cqw] text-[10cqw] font-extrabold leading-[1.05] tracking-[-0.03em] text-white">{letterTitle || `Gửi ${to}`}</p></Pop>
            <div className="mt-[6cqw] space-y-[3cqw]">
              {message.slice(0, 6).map((l, i) => (
                <p key={i} className="text-[4.8cqw] font-medium leading-snug text-white/85" style={{ animation: `wrapped-rise 0.6s ${400 + i * 220}ms both` }}>
                  {l}
                </p>
              ))}
            </div>
            {from && <Pop delay={600 + message.length * 220}><p className="mt-[6cqw] text-[4.8cqw] font-extrabold" style={{ color: ROSE }}>— {from}</p></Pop>}
          </div>
        </>
      ),
    });
  }

  slides.push({
    key: "summary",
    auto: false,
    body: (
      <div className="relative flex h-full flex-col items-center justify-center px-[7cqw]" style={{ background: "radial-gradient(90% 60% at 15% 0%, #5A0B20 0%, rgba(90,11,32,0) 100%), radial-gradient(80% 50% at 100% 100%, #4A0A1C 0%, rgba(74,10,28,0) 100%)" }}>
        <Confetti count={30} colors={[CHAMPAGNE, BLUSH, PINK, "#FFFFFF", "#C8102E"]} />
        <Pop><p className="relative text-center text-[7cqw] font-extrabold tracking-[-0.02em]" style={{ color: BLUSH }}>Cặp đôi số 1 của năm {year}</p></Pop>
        <Pop delay={200} className="relative mt-[6cqw] w-full">
          <div
            className="relative flex w-full overflow-hidden rounded-[4cqw] rounded-tl-[16cqw] shadow-2xl"
            style={{
              transform: "rotate(-2.5deg)",
              background: `linear-gradient(165deg, #FBEBD6 0%, ${ROSE} 26%, ${PINK} 56%, #A3112E 100%)`,
              boxShadow: "0 3cqw 10cqw rgba(0,0,0,.55), 0 0 10cqw rgba(232,87,122,.3)",
            }}
          >
            <span aria-hidden className="absolute inset-0" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.35) 0.35cqw, transparent 0.45cqw)", backgroundSize: "3.2cqw 3.2cqw", maskImage: "linear-gradient(180deg, transparent 30%, black 60%, transparent 95%)" }} />
            <div className="relative flex-1 px-[6cqw] pb-[5cqw] pt-[6cqw]">
              <div className="mx-auto flex h-[34cqw] w-[34cqw] items-center justify-center rounded-full" style={{ background: "#160A0E", border: "0.3cqw solid #FFF6F7" }}>
                <HeartMark size="20cqw" />
              </div>
              <p className="mt-[5cqw] text-[11cqw] font-extrabold leading-[1] tracking-[-0.04em] text-white" style={{ textShadow: "0 0.6cqw 2cqw rgba(110,15,36,.4)" }}>
                {to}
                {from && (
                  <>
                    <br />&amp; {from}
                  </>
                )}
              </p>
              <span className="mt-[4cqw] block h-[0.3cqw] w-full bg-white/80" />
              <div className="mt-[3cqw] grid grid-cols-2 gap-[3cqw] text-white">
                <div>
                  <p className="text-[2.8cqw] font-extrabold uppercase">Bên nhau</p>
                  <p className="text-[8.6cqw] font-extrabold leading-none tracking-[-0.03em]"><CountUp value={totalDays} delay={500} /></p>
                  <p className="text-[2.8cqw] font-bold uppercase">ngày</p>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[2.8cqw] font-extrabold uppercase">{headline.label}</p>
                  <p className="break-words text-[7cqw] font-extrabold leading-none tracking-[-0.03em]">{headline.value}</p>
                  <span className="mt-[1.2cqw] inline-block whitespace-nowrap rounded-full bg-white px-[2cqw] py-[0.6cqw] text-[2.1cqw] font-extrabold uppercase text-[#A3112E]">của riêng hai đứa</span>
                </div>
              </div>
            </div>
            <div className="relative flex w-[13cqw] shrink-0 flex-col items-center gap-[3cqw] border-l border-white/40 bg-white/25 py-[4cqw] text-[#2A0710]">
              <HeartMark size="7cqw" />
              <p className="text-[4.4cqw] font-extrabold uppercase tracking-[0.02em] [writing-mode:vertical-rl]">{year} Wrapped</p>
              <p className="text-[2.6cqw] font-bold uppercase [writing-mode:vertical-rl]">Cặp đôi số 1</p>
              <span className="mt-auto h-px w-[4cqw] bg-[#2A0710]" />
              <p className="text-[2.6cqw] font-bold [writing-mode:vertical-rl]">001</p>
            </div>
          </div>
        </Pop>
        <Pop delay={500} className="relative">
          <p className="mt-[8cqw] text-center text-[3.4cqw] text-white/60">chụp màn hình để giữ lại tấm thẻ này</p>
        </Pop>
        <Pop delay={650} className="relative">
          <button
            type="button"
            data-no-nav
            onClick={() => setIndex(0)}
            className="mt-[4cqw] min-h-[44px] rounded-full border border-white/30 px-[7cqw] text-[3.8cqw] font-bold text-white"
          >
            xem lại từ đầu
          </button>
        </Pop>
      </div>
    ),
  });

  const slide = slides[Math.min(index, slides.length - 1)];
  const songIndex = slides.findIndex((s) => s.key === "song");
  const last = slides.length - 1;

  function go(delta: number) {
    setIndex((i) => Math.max(0, Math.min(last, i + delta)));
  }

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
    <main className="relative flex min-h-dvh flex-col font-sans text-white" style={{ backgroundColor: "#07030A" }}>
      {topBar}

      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden"
        onClick={(e) => {
          // wide screens: clicking the dark sides moves too
          if (!started || e.target !== e.currentTarget) return;
          go(e.clientX < window.innerWidth / 2 ? -1 : 1);
        }}
      >
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(60% 50% at 50% 30%, rgba(200,16,46,.22), rgba(7,3,10,0) 70%)" }} />

        <div
          className="relative h-dvh max-h-[100dvh] w-full max-w-[min(100vw,calc(100dvh*9/16))] select-none overflow-hidden sm:rounded-[28px] sm:shadow-2xl"
          style={{ containerType: "inline-size", backgroundColor: BG }}
        >
          {!started ? (
            <div className="absolute inset-0 flex flex-col">
              <Aurora kind="split" />
              <Header year={year} />
              <div className="relative flex flex-1 flex-col items-center justify-center px-[7cqw] pt-[10cqw]">
                <Pop className="relative z-10 -mb-[4cqw] flex items-center gap-[2cqw] self-start pl-[2cqw]">
                  <HeartMark size="11cqw" style={{ transform: "rotate(-8deg)" }} />
                  <span
                    className="text-[10cqw] font-extrabold italic leading-none tracking-[-0.06em]"
                    style={{
                      color: "#170A0E",
                      WebkitTextStroke: `0.45cqw ${ROSE}`,
                      textShadow: "0 0 2.4cqw rgba(232,87,122,.8), 0.6cqw 0.6cqw 0 rgba(200,16,46,.7)",
                    }}
                  >
                    {year}WRAPPED
                  </span>
                </Pop>
                <Pop delay={200} className="w-full">
                  <div className="relative w-full overflow-hidden pb-[4cqw] pt-[12cqw] text-center" style={{ background: "#170A10" }}>
                    <span
                      aria-hidden
                      className="absolute inset-x-[-20%] bottom-[-30%] h-[80%] rounded-[50%]"
                      style={{ background: `radial-gradient(closest-side, #FBE6D3 0%, ${ROSE} 25%, ${PINK} 50%, #C8102E 72%, rgba(110,15,36,0) 100%)`, filter: "blur(4cqw)", animation: "wrapped-aurora 9s ease-in-out infinite alternate" }}
                    />
                    <p className="relative text-[8.6cqw] font-extrabold leading-[1.1] tracking-[-0.02em] text-white">
                      Năm yêu nhau
                      <br />
                      của {names}
                    </p>
                    <p
                      className="relative mt-[6cqw] text-[30cqw] font-extrabold leading-[0.9] tracking-[-0.06em]"
                      style={{ color: "#170A0E", WebkitTextStroke: `0.35cqw ${BLUSH}`, textShadow: "0 0 3cqw rgba(251,230,211,.55)" }}
                    >
                      {year}
                    </p>
                  </div>
                </Pop>
                <Pop delay={450}>
                  <p data-cover-sub className="mt-[6cqw] text-balance text-center text-[4cqw] font-semibold" style={{ color: ROSE }}>Một năm yêu nhau, gói gọn trong vài con số.</p>
                </Pop>
              </div>
              <div className="relative flex justify-center pb-[12cqw]">
                <button
                  type="button"
                  onClick={begin}
                  className="min-h-[52px] rounded-full px-[14cqw] text-[4.2cqw] font-extrabold text-[#2A0710] transition-transform hover:scale-105"
                  style={{ background: `linear-gradient(90deg, #FBE6D3, ${ROSE})`, boxShadow: "0 0 6cqw rgba(232,87,122,.55)", animation: "wrapped-pop 0.7s 800ms cubic-bezier(.2,.8,.2,1) both" }}
                >
                  Bắt đầu
                </button>
              </div>
            </div>
          ) : (
            <div
              className="absolute inset-0 cursor-pointer touch-manipulation"
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => {
                press.current = null;
                setPaused(false);
              }}
            >
              <div key={slide.key} className="absolute inset-0" style={{ animation: "wrapped-enter 0.8s cubic-bezier(.2,.8,.2,1) both" }}>
                <div className="absolute inset-0" style={{ animation: `wrapped-kenburns ${SLIDE_MS}ms linear both` }}>
                  {slide.body}
                </div>
              </div>
              <span
                key={`flash-${index}`}
                aria-hidden
                className="pointer-events-none absolute inset-0 z-[5]"
                style={{
                  background: "radial-gradient(circle at 50% 45%, rgba(246,191,203,.5) 0%, rgba(200,16,46,.22) 40%, rgba(14,6,9,0) 75%)",
                  animation: "wrapped-flash 0.8s ease-out both",
                }}
              />
              {slide.key !== "summary" && <Header year={year} />}

              {/* progress */}
              <div className="absolute inset-x-[4cqw] top-[3cqw] z-10 flex gap-[1.2cqw]" aria-hidden>
                {slides.map((s, i) => (
                  <span key={s.key} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">
                    {i < index && <span className="block h-full w-full bg-white" />}
                    {i === index && (
                      <span
                        key={`${s.key}-${index}`}
                        className="block h-full bg-white"
                        style={{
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
              <button type="button" onClick={() => go(-1)} aria-label="Trang trước" className="h-11 w-11 rounded-full bg-white/10 text-lg text-white backdrop-blur" style={{ visibility: index === 0 ? "hidden" : "visible" }}>
                ‹
              </button>
              <button type="button" onClick={() => go(1)} aria-label="Trang sau" className="h-11 w-11 rounded-full bg-white/10 text-lg text-white backdrop-blur" style={{ visibility: index === last ? "hidden" : "visible" }}>
                ›
              </button>
            </div>
          )}
        </div>
      </div>

      {slug && (
        <Link
          href={`/site/${slug}/manage`}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[#C8102E] px-4 py-2.5 text-xs text-white shadow-lg transition-opacity hover:opacity-90"
        >
          ✎ chỉnh sửa
        </Link>
      )}
    </main>
  );
}
