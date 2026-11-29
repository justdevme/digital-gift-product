"use client";

import { useEffect, useState } from "react";

type ChristmasCountdownProps = {
  tone?: "onDark" | "onLight";
  accent?: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

function getTarget(now: Date) {
  const year = now.getFullYear();
  const thisYear = new Date(year, 11, 25);
  if (now.getTime() >= thisYear.getTime() + DAY_MS) {
    return new Date(year + 1, 11, 25);
  }
  return thisYear;
}

function getParts(now: Date) {
  const target = getTarget(now);
  const diff = target.getTime() - now.getTime();
  if (diff <= 0) return null;
  return {
    days: Math.floor(diff / DAY_MS),
    hours: Math.floor((diff / (60 * 60 * 1000)) % 24),
    minutes: Math.floor((diff / (60 * 1000)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

export function ChristmasCountdown({
  tone = "onDark",
  accent = "#D4A44C",
}: ChristmasCountdownProps) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const parts = now ? getParts(now) : undefined;
  const onDark = tone === "onDark";

  if (parts === null) {
    return (
      <p
        className="font-handwriting text-3xl"
        style={{ color: onDark ? accent : undefined }}
      >
        Giáng sinh vui vẻ!
      </p>
    );
  }

  const units = [
    { label: "ngày", value: parts?.days },
    { label: "giờ", value: parts?.hours },
    { label: "phút", value: parts?.minutes },
    { label: "giây", value: parts?.seconds },
  ];

  return (
    <div className="flex justify-center gap-2 sm:gap-3" aria-live="off">
      {units.map((u) => (
        <div
          key={u.label}
          className={`min-w-[62px] rounded-lg px-3 py-2 text-center sm:min-w-[72px] ${
            onDark
              ? "bg-white/10 ring-1 ring-white/15 backdrop-blur-sm"
              : "bg-white ring-1 ring-pine-100"
          }`}
        >
          <div
            className={`font-voice text-2xl tabular-nums sm:text-3xl ${
              onDark ? "text-white" : "text-pine-800"
            }`}
          >
            {u.value === undefined ? "--" : String(u.value).padStart(2, "0")}
          </div>
          <div
            className="text-[10px] uppercase tracking-[0.2em]"
            style={{ color: onDark ? accent : "#5b6f63" }}
          >
            {u.label}
          </div>
        </div>
      ))}
    </div>
  );
}
