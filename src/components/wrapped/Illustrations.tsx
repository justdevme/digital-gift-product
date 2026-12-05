"use client";

import { useEffect, useState, type CSSProperties } from "react";

/* All sizes are in cqw so the drawings scale with the story frame. */

const anim = (name: string, ms: number, delay = 0, extra = "both"): CSSProperties => ({
  animation: `${name} ${ms}ms ${delay}ms ${extra}`,
});

/* ------------------------------------------------------------------ count up */

/**
 * Counts the leading number of a value up from zero ("48.210" -> 0 ... 48.210, "7 lần" -> 0 ... 7 lần).
 * Values that do not start with a whole number are shown as they are.
 */
export function CountUp({ value, delay = 400, ms = 1600 }: { value: string | number; delay?: number; ms?: number }) {
  const text = String(value);
  const m = text.match(/^(\d{1,3}(?:\.\d{3})+|\d+)([^]*)$/);
  const target = m ? Number(m[1].replace(/\./g, "")) : NaN;
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!Number.isFinite(target)) return;
    let raf = 0;
    const t0 = performance.now() + delay;
    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - t0) / ms));
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, delay, ms]);

  if (!m || !Number.isFinite(target)) return <>{text}</>;
  return (
    <>
      <span>{n.toLocaleString("vi-VN")}</span>
      {m[2]}
    </>
  );
}

/* ------------------------------------------------------------------ pieces */

function Heart({ size, color, style }: { size: string; color: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 24 22" aria-hidden className="absolute block" style={{ width: size, height: size, ...style }}>
      <path d="M12 21.5 2.6 12.4A6 6 0 0 1 12 4.3a6 6 0 0 1 9.4 8.1Z" fill={color} />
    </svg>
  );
}

/** Small hearts drifting upward; used behind the closing note. */
export function RisingHearts({ color, count = 9 }: { color: string; count?: number }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }, (_, i) => (
        <Heart
          key={i}
          size={`${3 + ((i * 7) % 5)}cqw`}
          color={color}
          style={{
            left: `${6 + ((i * 37) % 88)}%`,
            bottom: "-8cqw",
            opacity: 0.55,
            animation: `wrapped-float-up ${7000 + (i % 4) * 1400}ms ${i * 650}ms linear infinite`,
          }}
        />
      ))}
    </div>
  );
}

/** Twinkling four-point stars. */
export function Stars({ color, count = 10, area = "inset-0" }: { color: string; count?: number; area?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute ${area}`}>
      {Array.from({ length: count }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 20 20"
          className="absolute block"
          style={{
            width: `${2 + (i % 3)}cqw`,
            left: `${(i * 41) % 94}%`,
            top: `${(i * 29) % 90}%`,
            animation: `wrapped-twinkle ${2200 + (i % 4) * 500}ms ${i * 280}ms ease-in-out infinite`,
          }}
        >
          <path d="M10 0c.8 5.6 4.4 9.2 10 10-5.6.8-9.2 4.4-10 10-.8-5.6-4.4-9.2-10-10C5.6 9.2 9.2 5.6 10 0Z" fill={color} />
        </svg>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ per slide */

/** Twelve months, filling in one by one up to the current month. */
export function MonthsFill({ fg, accent, from, month }: { fg: string; accent: string; from: number; month: number }) {
  return (
    <div aria-hidden className="absolute inset-x-[8cqw] bottom-[6%] grid grid-cols-12 items-end gap-[1.6cqw]">
      {Array.from({ length: 12 }, (_, i) => {
        const on = i >= from && i <= month;
        return (
          <div key={i} className="flex flex-col items-center gap-[1.4cqw]">
            <span
              className="block w-full origin-bottom rounded-full"
              style={{
                height: `${6 + ((i * 5) % 7)}cqw`,
                backgroundColor: on ? accent : `${fg}22`,
                ...anim("wrapped-grow-y", 700, 900 + i * 90, "cubic-bezier(.2,.8,.2,1) both"),
              }}
            />
            <span className="text-[2.2cqw] opacity-60">{i + 1}</span>
          </div>
        );
      })}
    </div>
  );
}

/** Equalizer bars and notes for the song slide. */
export function Equalizer({ color }: { color: string }) {
  return (
    <div aria-hidden className="mt-[5cqw] flex h-[8cqw] items-end justify-center gap-[1.2cqw]">
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className="block w-[1.4cqw] origin-bottom rounded-full"
          style={{
            height: "100%",
            backgroundColor: color,
            animation: `wrapped-eq ${700 + (i % 4) * 160}ms ${i * 90}ms ease-in-out infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

export function FloatingNotes({ color }: { color: string }) {
  const notes = ["♪", "♫", "♪", "♬", "♫", "♪"];
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {notes.map((n, i) => (
        <span
          key={i}
          className="absolute font-cormorant"
          style={{
            color,
            fontSize: `${5 + (i % 3) * 2}cqw`,
            left: `${10 + i * 15}%`,
            top: "46%",
            opacity: 0,
            animation: `wrapped-note ${4200 + (i % 3) * 700}ms ${i * 700}ms ease-out infinite`,
          }}
        >
          {n}
        </span>
      ))}
    </div>
  );
}

/** Chat bubbles popping in, the last one still typing. */
function Chat({ fg, accent }: { fg: string; accent: string }) {
  const rows: { side: "l" | "r"; w: string }[] = [
    { side: "l", w: "34cqw" },
    { side: "r", w: "26cqw" },
    { side: "l", w: "40cqw" },
  ];
  return (
    <div className="flex w-[62cqw] flex-col gap-[2.4cqw]">
      {rows.map((r, i) => (
        <span
          key={i}
          className={`block h-[7cqw] rounded-[3.5cqw] ${r.side === "r" ? "self-end rounded-br-[1cqw]" : "rounded-bl-[1cqw]"}`}
          style={{
            width: r.w,
            backgroundColor: r.side === "r" ? accent : `${fg}26`,
            ...anim("wrapped-pop", 500, 900 + i * 450, "cubic-bezier(.2,.8,.2,1) both"),
          }}
        />
      ))}
      <span
        className="flex h-[7cqw] w-[18cqw] items-center justify-center gap-[1.2cqw] self-end rounded-[3.5cqw] rounded-br-[1cqw]"
        style={{ backgroundColor: accent, ...anim("wrapped-pop", 500, 2300, "cubic-bezier(.2,.8,.2,1) both") }}
      >
        {[0, 1, 2].map((d) => (
          <span
            key={d}
            className="block h-[1.6cqw] w-[1.6cqw] rounded-full"
            style={{ backgroundColor: fg, animation: `wrapped-typing 1.1s ${2600 + d * 160}ms ease-in-out infinite` }}
          />
        ))}
      </span>
    </div>
  );
}

/** A crescent moon, stars and a phone that keeps ringing. */
function NightCall({ fg, accent }: { fg: string; accent: string }) {
  return (
    <div className="relative h-[40cqw] w-[70cqw]">
      <Stars color={accent} count={8} />
      <svg viewBox="0 0 40 40" className="absolute left-[6cqw] top-[2cqw] block w-[16cqw]" style={anim("wrapped-pop", 700, 800)}>
        <path d="M27 4a16 16 0 1 0 9 26A13 13 0 0 1 27 4Z" fill={accent} />
      </svg>
      <div className="absolute bottom-[2cqw] right-[10cqw] h-[22cqw] w-[22cqw]">
        {[0, 1].map((k) => (
          <span
            key={k}
            className="absolute inset-0 rounded-full border"
            style={{ borderColor: accent, animation: `wrapped-ping 2s ${1200 + k * 1000}ms ease-out infinite` }}
          />
        ))}
        <svg viewBox="0 0 24 24" className="absolute inset-[5cqw] block" style={{ animation: "wrapped-ring 1.6s 1.2s ease-in-out infinite" }}>
          <path
            d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1Z"
            fill={fg}
          />
        </svg>
      </div>
    </div>
  );
}

/** A steaming bowl with chopsticks. */
function Bowl({ fg, accent }: { fg: string; accent: string }) {
  return (
    <div className="relative h-[40cqw] w-[56cqw]" style={anim("wrapped-pop", 700, 900)}>
      {[0, 1, 2].map((k) => (
        <svg
          key={k}
          viewBox="0 0 10 40"
          className="absolute bottom-[18cqw] block h-[16cqw] w-[4cqw]"
          style={{ left: `${18 + k * 8}cqw`, opacity: 0, animation: `wrapped-steam 2.6s ${1300 + k * 450}ms ease-out infinite` }}
        >
          <path d="M5 40c-5-6 5-10 0-16S5 12 5 0" fill="none" stroke={fg} strokeWidth="1.6" strokeLinecap="round" opacity="0.6" />
        </svg>
      ))}
      <svg viewBox="0 0 100 50" className="absolute bottom-0 left-0 block w-full">
        <line x1="62" y1="2" x2="96" y2="26" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        <line x1="56" y1="4" x2="92" y2="30" stroke={accent} strokeWidth="2.2" strokeLinecap="round" />
        <path d="M6 22h88a44 26 0 0 1-88 0Z" fill={fg} />
        <path d="M6 22h88" stroke={accent} strokeWidth="2" />
        <path d="M30 48h40" stroke={fg} strokeWidth="3" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/** Two halves of a heart sliding back together. */
function Mend({ accent }: { accent: string }) {
  return (
    <div className="relative h-[34cqw] w-[38cqw]" style={{ animation: "wrapped-beat 1.3s 2.4s ease-in-out infinite" }}>
      <svg viewBox="0 0 24 22" className="absolute inset-0 block h-full w-full" style={{ animation: "wrapped-mend-l 1.4s 900ms cubic-bezier(.2,.8,.2,1) both" }}>
        <path d="M12 21.5 2.6 12.4A6 6 0 0 1 12 4.3l-1.6 4 2.4 3-2 3.2 1.2 7Z" fill={accent} />
      </svg>
      <svg viewBox="0 0 24 22" className="absolute inset-0 block h-full w-full" style={{ animation: "wrapped-mend-r 1.4s 900ms cubic-bezier(.2,.8,.2,1) both" }}>
        <path d="M12 21.5l-1.2-7 2-3.2-2.4-3 1.6-4a6 6 0 0 1 9.4 8.1Z" fill={accent} />
      </svg>
    </div>
  );
}

function FloatingHeartsBox({ accent }: { accent: string }) {
  return (
    <div className="relative h-[34cqw] w-[60cqw]">
      {[0, 1, 2, 3, 4].map((i) => (
        <Heart
          key={i}
          size={`${6 + (i % 3) * 3}cqw`}
          color={accent}
          style={{
            left: `${8 + i * 18}%`,
            bottom: 0,
            animation: `wrapped-float-up 3.6s ${900 + i * 400}ms ease-out infinite`,
          }}
        />
      ))}
    </div>
  );
}

/** Picks a drawing from the words in the stat label. */
export function StatIllustration({ label, fg, accent }: { label: string; fg: string; accent: string }) {
  const l = label.toLowerCase();
  let art;
  if (/tin nhắn|nhắn tin|chat|message/.test(l)) art = <Chat fg={fg} accent={accent} />;
  else if (/gọi|call|đêm|thức/.test(l)) art = <NightCall fg={fg} accent={accent} />;
  else if (/ăn|món|uống|cà phê|trà sữa|quán/.test(l)) art = <Bowl fg={fg} accent={accent} />;
  else if (/giận|cãi|xin lỗi|làm lành|dỗi/.test(l)) art = <Mend accent={accent} />;
  else art = <FloatingHeartsBox accent={accent} />;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-[7%] flex justify-center">
      {art}
    </div>
  );
}
