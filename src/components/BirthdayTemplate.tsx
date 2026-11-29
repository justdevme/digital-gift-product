"use client";
/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { shadeHex } from "@/lib/color";
import { extractSpotifyTrackId } from "@/lib/spotify";
import { useSpotifyController } from "@/lib/useSpotifyController";
import { Reveal } from "@/components/Reveal";
import { PhotoBook } from "@/components/christmas/PhotoBook";
import type { PremiumTemplateProps } from "@/components/premium/types";
import {
  Art,
  Confetti,
  GoldButton,
  IntroOverlay,
  LetterCard,
  PremiumTimeline,
  SectionHead,
  SongPanel,
  splitNames,
  useIntro,
} from "@/components/premium/parts";

/** Birthday: blow out the candle on a two-tier cake, then greeting, letter, album and a year of moments. */
export function BirthdayTemplate({
  slug,
  coupleNames,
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
  const ink = theme.primary;
  const gold = theme.accent;
  const [to, from] = splitNames(coupleNames);
  const [opened, setOpened] = useState(false);
  const [blown, setBlown] = useState(false);
  const [ready, setReady] = useState(false);
  const readyTimer = useRef<number | undefined>(undefined);
  const { visible, leaving, close } = useIntro(slug ? `dam-say-intro-${slug}` : undefined);

  const trackId = extractSpotifyTrackId(songUrl);
  const { containerRef: spotifyRef, play: playSong } = useSpotifyController(trackId);

  useEffect(() => () => window.clearTimeout(readyTimer.current), []);

  function blow() {
    if (blown) return;
    setBlown(true);
    readyTimer.current = window.setTimeout(() => setReady(true), 2200);
  }

  function openGift() {
    setOpened(true);
    playSong();
    close();
  }

  return (
    <main className="relative flex min-h-screen flex-col bg-[#F8F3EC] text-[#2E241D]">
      <IntroOverlay visible={visible} leaving={leaving}>
        <Art src={introImage ?? "/premium/cake.webp"} ratio={941 / 1672} alt="Bánh kem hai tầng viền vàng với một cây nến" background="#E3C6B1">
          {blown && (
            <>
              {/* hides the flame; the smoke rises from the wick */}
              <span
                aria-hidden
                className="absolute rounded-full"
                style={{
                  left: "49.8%",
                  top: "21.8%",
                  width: "12cqw",
                  height: "13cqw",
                  transform: "translate(-50%,-50%)",
                  background: "radial-gradient(ellipse, #ecc8aa 62%, rgba(236,200,170,0) 100%)",
                }}
              />
              <span
                aria-hidden
                className="absolute block w-[0.9cqw] rounded-full"
                style={{
                  left: "49.8%",
                  top: "19%",
                  height: "7cqw",
                  background: "linear-gradient(180deg, rgba(150,140,130,0), rgba(150,140,130,0.5))",
                  animation: "smoke-rise 2.4s ease-out both",
                }}
              />
              <Confetti count={40} />
            </>
          )}

          <img
            src="/premium/balloons.webp"
            alt=""
            aria-hidden
            draggable={false}
            className="absolute w-[17cqw]"
            style={{ left: "9%", top: "17%", transform: "rotate(-6deg)", animation: "premium-bob 6s ease-in-out infinite" }}
          />
          <img
            src="/premium/balloons.webp"
            alt=""
            aria-hidden
            draggable={false}
            className="absolute w-[15cqw]"
            style={{ right: "9%", top: "19%", transform: "scaleX(-1) rotate(-8deg)", animation: "premium-bob 7s 1s ease-in-out infinite" }}
          />

          <div className="absolute inset-x-0 text-center" style={{ top: "7%", padding: "0 8cqw" }}>
            <p className="text-[2.8cqw] uppercase tracking-[0.4em] text-[#9A6B3C]">
              {blown ? "điều ước đã gửi đi" : "happy birthday"}
            </p>
            <p className="mt-[2cqw] font-cormorant text-[10cqw] font-light italic leading-[1.05]">
              {blown ? `Chúc mừng, ${to}` : "Hôm nay là của em"}
            </p>
          </div>

          {!blown && (
            <button
              type="button"
              onClick={blow}
              aria-label="Chạm vào bánh để thổi nến"
              className="absolute cursor-pointer"
              style={{ left: "18%", top: "18%", width: "64%", height: "56%" }}
            />
          )}

          <div className="absolute inset-x-0 text-center" style={{ top: "84%", padding: "0 10cqw" }}>
            <p className="text-[3.4cqw] font-medium leading-[1.5] text-[#4A3626]">
              {blown ? "Tuổi mới cứ dịu dàng và rực rỡ như vầy nhé." : "Nhắm mắt, ước một điều, rồi chạm vào bánh."}
            </p>
          </div>
          {ready && (
            <div className="absolute inset-x-0 flex justify-center" style={{ bottom: "4%" }}>
              <GoldButton onClick={openGift}>mở quà</GoldButton>
            </div>
          )}
        </Art>
        <button
          type="button"
          onClick={close}
          className="absolute right-3 top-3 min-h-[44px] px-3 text-[13px] text-[#2E241D]/70 hover:text-[#2E241D]"
        >
          bỏ qua
        </button>
      </IntroOverlay>

      {topBar}

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#2E241D]/10 bg-[#F8F3EC]/85 px-5 py-3 backdrop-blur sm:px-8">
        <span className="font-cormorant text-2xl italic" style={{ color: gold }}>
          {coupleNames}
        </span>
        <nav className="hidden gap-6 text-xs uppercase tracking-[0.18em] text-[#2E241D]/65 sm:flex">
          <a href="#letter" className="hover:text-[#2E241D]">thư</a>
          <a href="#album" className="hover:text-[#2E241D]">album</a>
          <a href="#music" className="hover:text-[#2E241D]">nhạc</a>
          <a href="#year" className="hover:text-[#2E241D]">một năm qua</a>
        </nav>
      </header>

      {/* HERO */}
      <section className="relative isolate overflow-hidden px-6 pb-24 pt-20 text-center" style={{ background: "linear-gradient(180deg,#F8F3EC 0%,#EFE5D9 100%)" }}>
        <img src="/premium/balloons.webp" alt="" aria-hidden draggable={false} className="absolute -left-6 top-10 w-32 -rotate-6 sm:left-[8%] sm:w-44" style={{ animation: "premium-bob 6s ease-in-out infinite" }} />
        <img src="/premium/balloons.webp" alt="" aria-hidden draggable={false} className="absolute -right-6 top-24 w-28 -scale-x-100 sm:right-[8%] sm:w-40" style={{ animation: "premium-bob 7s 1s ease-in-out infinite" }} />
        <Reveal className="relative mx-auto max-w-2xl">
          <p className="mb-5 text-[11px] uppercase tracking-[0.4em]" style={{ color: gold }}>sinh nhật</p>
          <h1 className="font-cormorant text-5xl font-light italic leading-[1.05] sm:text-7xl">
            Chúc mừng sinh nhật, {to}
          </h1>
          {from && <p className="mt-6 text-sm text-[#2E241D]/65">một món quà nhỏ từ {from}</p>}
          <a href="#letter" className="float-soft mt-12 inline-flex flex-col items-center gap-1 text-[11px] uppercase tracking-[0.25em] text-[#2E241D]/60">
            đọc thư
            <span aria-hidden className="text-base">↓</span>
          </a>
        </Reveal>
      </section>

      {/* LETTER */}
      <section id="letter" className="scroll-mt-16 px-5 py-20" style={{ backgroundColor: "#E9DCCB" }}>
        <Reveal>
          <LetterCard title={letterTitle} body={letterBody} signature={from} accent={gold} />
        </Reveal>
      </section>

      {/* ALBUM */}
      <section id="album" className="scroll-mt-16 overflow-hidden px-6 py-20" style={{ backgroundColor: ink }}>
        <Reveal>
          <PhotoBook
            photos={photos}
            title="tuổi mới của em"
            coupleNames={coupleNames}
            caption="Mỗi năm qua đi, anh lại thương em thêm một chút."
            burgundy={shadeHex(ink, 0.08)}
            gold={gold}
          />
        </Reveal>
      </section>

      {/* MUSIC */}
      <section id="music" className="scroll-mt-16 px-6 py-20 text-white" style={{ backgroundColor: shadeHex(ink, -0.04) }}>
        <Reveal>
          <SectionHead eyebrow="giai điệu" title="Bài hát tặng em" accent={gold} />
        </Reveal>
        <Reveal delay={100}>
          <SongPanel trackId={trackId} containerRef={spotifyRef} opened={opened} title={songTitle} artist={songArtist} accent={gold} />
        </Reveal>
      </section>

      {/* A YEAR OF MOMENTS */}
      <section id="year" className="scroll-mt-16 px-6 py-20" style={{ backgroundColor: "#F8F3EC" }}>
        <Reveal>
          <SectionHead eyebrow="hành trình" title="Một năm qua của em" accent={gold} dark={false} />
        </Reveal>
        <PremiumTimeline milestones={milestones} accent={gold} dark={false} />
      </section>

      <footer className="px-6 py-16 text-center" style={{ backgroundColor: ink }}>
        <p className="font-cormorant text-4xl font-light italic text-white">Happy Birthday</p>
        <p className="mt-2 text-sm text-white/70">{coupleNames}</p>
      </footer>

      {slug && (
        <Link
          href={`/site/${slug}/manage`}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-2.5 text-xs text-white shadow-lg transition-opacity hover:opacity-90"
          style={{ backgroundColor: ink }}
        >
          ✎ chỉnh sửa
        </Link>
      )}
    </main>
  );
}
