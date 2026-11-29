"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useState } from "react";
import { shadeHex } from "@/lib/color";
import { extractSpotifyTrackId } from "@/lib/spotify";
import { useSpotifyController } from "@/lib/useSpotifyController";
import { Reveal } from "@/components/Reveal";
import { PhotoBook } from "@/components/christmas/PhotoBook";
import type { PremiumTemplateProps } from "@/components/premium/types";
import {
  Art,
  Dust,
  GoldButton,
  IntroOverlay,
  LetterCard,
  PremiumTimeline,
  SectionHead,
  SongPanel,
  daysBetween,
  parseLocalDate,
  splitNames,
  useIntro,
} from "@/components/premium/parts";

function CountUp({ to, ms = 1800 }: { to: number; ms?: number }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms]);
  return <>{n.toLocaleString("vi-VN")}</>;
}

/** Hours and minutes since the start date, ticking once a minute. Empty on the server to avoid a mismatch. */
function useClock(start: Date) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const first = window.setTimeout(() => setNow(new Date()), 0);
    const every = window.setInterval(() => setNow(new Date()), 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(every);
    };
  }, []);
  if (!now) return null;
  const mins = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 60_000));
  return { hours: Math.floor(mins / 60) % 24, minutes: mins % 60 };
}

/** Anniversary: gold rings, a live counter of days together, milestones with video, a wine-lit letter. */
export function AnniversaryTemplate({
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
  introImage,
  topBar,
}: PremiumTemplateProps) {
  const wine = theme.primary;
  const gold = theme.accent;
  const [to, from] = splitNames(coupleNames);
  const [opened, setOpened] = useState(false);
  const { visible, leaving, close } = useIntro(slug ? `dam-say-intro-${slug}` : undefined);

  const start = parseLocalDate(startDate);
  const days = daysBetween(start, new Date());
  const clock = useClock(start);

  const trackId = extractSpotifyTrackId(songUrl);
  const { containerRef: spotifyRef, play: playSong } = useSpotifyController(trackId);

  function begin() {
    setOpened(true);
    playSong();
    close();
  }

  return (
    <main className="relative flex min-h-screen flex-col bg-[#170709] text-[#EFE6DA]">
      <IntroOverlay visible={visible} leaving={leaving}>
        <Art src={introImage ?? "/premium/rings.webp"} ratio={1000 / 1333} alt="Hai chiếc nhẫn vàng lồng vào nhau" background="#170709">
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[55%]"
            style={{ background: "linear-gradient(180deg, rgba(23,7,9,0), rgba(23,7,9,0.94) 70%)" }}
          />
          <Dust count={14} />
          <p
            className="absolute inset-x-0 text-center text-[3cqw] uppercase tracking-[0.42em] text-[#E9D3A0]"
            style={{ top: "6%" }}
          >
            {coupleNames}
          </p>
          <div className="absolute inset-x-0 text-center" style={{ top: "62%" }}>
            <p className="font-cormorant text-[24cqw] font-light leading-none tracking-tight text-[#F6EEDF]">
              <CountUp to={days} />
            </p>
            <p className="mt-[2cqw] text-[3cqw] uppercase tracking-[0.42em] text-[#D9BE86]">ngày bên nhau</p>
          </div>
          <div className="absolute inset-x-0 flex justify-center" style={{ bottom: "6%" }}>
            <GoldButton onClick={begin}>bắt đầu</GoldButton>
          </div>
        </Art>
        <button
          type="button"
          onClick={close}
          className="absolute right-3 top-3 min-h-[44px] px-3 text-[13px] text-white/70 hover:text-white"
        >
          bỏ qua
        </button>
      </IntroOverlay>

      {topBar}

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#170709]/85 px-5 py-3 backdrop-blur sm:px-8">
        <span className="font-cormorant text-2xl italic" style={{ color: gold }}>
          {coupleNames}
        </span>
        <nav className="hidden gap-6 text-xs uppercase tracking-[0.18em] text-white/65 sm:flex">
          <a href="#letter" className="hover:text-white">thư</a>
          <a href="#timeline" className="hover:text-white">cột mốc</a>
          <a href="#album" className="hover:text-white">album</a>
          <a href="#music" className="hover:text-white">nhạc</a>
        </nav>
      </header>

      {/* HERO: rings + live counter */}
      <section className="relative isolate overflow-hidden">
        <img
          src={introImage ?? "/premium/rings.webp"}
          alt="Hai chiếc nhẫn vàng lồng vào nhau"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover object-[50%_35%] opacity-90"
          style={{ WebkitMaskImage: "linear-gradient(180deg,#000 50%,transparent 100%)", maskImage: "linear-gradient(180deg,#000 50%,transparent 100%)" }}
        />
        <div className="relative z-10 flex min-h-[88vh] flex-col items-center justify-end px-6 pb-16 text-center">
          <Reveal>
            <p className="font-cormorant text-[110px] font-light leading-none tracking-tight text-[#F6EEDF] [text-shadow:0_4px_30px_rgba(0,0,0,0.6)] sm:text-[160px]">
              {days.toLocaleString("vi-VN")}
            </p>
            <p className="mt-2 text-[12px] uppercase tracking-[0.42em]" style={{ color: gold }}>ngày bên nhau</p>
            <p className="mt-3 min-h-5 text-sm text-white/65">
              {clock ? `${clock.hours} giờ · ${clock.minutes} phút · ` : ""}từ {start.toLocaleDateString("vi-VN")}
            </p>
          </Reveal>
        </div>
      </section>

      {/* LETTER by wine light */}
      <section id="letter" className="relative isolate scroll-mt-16 overflow-hidden px-5 py-24">
        <img src="/premium/wine.webp" alt="" aria-hidden draggable={false} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-55" />
        <div aria-hidden className="absolute inset-0 -z-10" style={{ background: "linear-gradient(180deg,#170709,rgba(23,7,9,0.45) 30%,rgba(23,7,9,0.45) 70%,#170709)" }} />
        <Reveal>
          <LetterCard title={letterTitle} body={letterBody} signature={from} accent={wine} />
        </Reveal>
      </section>

      {/* TIMELINE */}
      <section id="timeline" className="scroll-mt-16 px-6 py-20">
        <Reveal>
          <SectionHead eyebrow="hành trình" title={`Những cột mốc của ${to} và ${from || "người ấy"}`} accent={gold} />
        </Reveal>
        <PremiumTimeline milestones={milestones} accent={gold} />
      </section>

      {/* ALBUM */}
      <section id="album" className="scroll-mt-16 overflow-hidden px-6 py-20" style={{ backgroundColor: shadeHex(wine, -0.12) }}>
        <Reveal>
          <PhotoBook
            photos={photos}
            title="ngày mình yêu"
            coupleNames={coupleNames}
            caption="Từng ngày bên nhau đều đáng được giữ lại."
            burgundy={shadeHex(wine, 0.02)}
            gold={gold}
          />
        </Reveal>
      </section>

      {/* MUSIC */}
      <section id="music" className="scroll-mt-16 px-6 py-20">
        <Reveal>
          <SectionHead eyebrow="giai điệu" title="Bài hát của mình" accent={gold} />
        </Reveal>
        <Reveal delay={100}>
          <SongPanel
            trackId={trackId}
            containerRef={spotifyRef}
            opened={opened}
            title={songTitle}
            artist={songArtist}
            accent={gold}
            hint="bấm “bắt đầu” ở trên để nghe cùng lúc"
          />
        </Reveal>
      </section>

      <footer className="px-6 py-16 text-center">
        <p className="font-cormorant text-4xl font-light italic" style={{ color: gold }}>
          Còn rất nhiều ngày nữa
        </p>
        <p className="mt-2 text-sm text-white/70">{coupleNames}</p>
      </footer>

      {slug && (
        <Link
          href={`/site/${slug}/manage`}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-2.5 text-xs text-white shadow-lg transition-opacity hover:opacity-90"
          style={{ backgroundColor: wine }}
        >
          ✎ chỉnh sửa
        </Link>
      )}
    </main>
  );
}
