"use client";

import Link from "next/link";
import { useState } from "react";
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
  PremiumTimeline,
  SectionHead,
  SongPanel,
  splitNames,
} from "@/components/premium/parts";

type Stage = "sealed" | "letter" | "ask" | "yes";

const NO_LABELS = ["Không", "Chắc chưa?", "Nghĩ lại đi mà", "Không bấm được đâu", "Thôi đồng ý đi"];

/** Confession: break a wax seal, read the letter, then a question whose "no" button runs away. */
export function ProposalTemplate({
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
  const wax = theme.primary;
  const gold = theme.accent;
  const [to, from] = splitNames(coupleNames);
  const [stage, setStage] = useState<Stage>("sealed");
  const [opened, setOpened] = useState(false);
  const [dodges, setDodges] = useState(0);
  const [noPos, setNoPos] = useState({ x: 76, y: 50 });

  const trackId = extractSpotifyTrackId(songUrl);
  const { containerRef: spotifyRef, play: playSong } = useSpotifyController(trackId);

  const paragraphs = letterBody.split(/\n+/).filter((p) => p.trim());

  function breakSeal() {
    setOpened(true);
    playSong();
    setStage("letter");
  }

  function dodge() {
    setDodges((n) => n + 1);
    setNoPos({ x: 14 + Math.random() * 72, y: 12 + Math.random() * 76 });
  }

  const paper = "linear-gradient(165deg, #F7F0EB 0%, #EEDFD7 60%, #E3CEC4 100%)";

  return (
    <main className="relative flex min-h-screen flex-col bg-[#24020A] text-white">
      {topBar}

      {/* STAGE */}
      <section className="relative h-dvh w-full overflow-hidden text-[#3B2A28]">
        {stage === "sealed" && (
          <Art src={introImage ?? "/premium/envelope.webp"} ratio={1000 / 1333} alt="Phong bì giấy ngà niêm sáp đỏ" background="#C99C8C">
            <div className="absolute inset-x-0 text-center" style={{ top: "6%" }}>
              <p className="text-[2.8cqw] uppercase tracking-[0.42em] text-[#6E3E36]">một lá thư</p>
              <p className="mt-[2cqw] font-cormorant text-[10cqw] italic leading-none text-[#3A1A16]">gửi {to}</p>
            </div>
            <button
              type="button"
              onClick={breakSeal}
              aria-label="Bẻ dấu sáp để mở thư"
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FFEBC8]/80 bg-[#FFEBC8]/10"
              style={{ left: "51.2%", top: "51.8%", width: "17cqw", height: "17cqw" }}
            >
              <span
                aria-hidden
                className="absolute inset-0 rounded-full border border-[#FFEBC8]"
                style={{ animation: "ring-pulse 2s ease-out infinite" }}
              />
            </button>
            <p
              className="absolute inset-x-0 text-center text-[2.8cqw] uppercase tracking-[0.3em] text-[#FFF3E6] [text-shadow:0_1px_8px_rgba(80,30,25,0.6)]"
              style={{ top: "86%" }}
            >
              chạm vào dấu sáp
            </p>
          </Art>
        )}

        {stage === "letter" && (
          <div className="flex h-full items-center justify-center px-5 py-10" style={{ background: paper }}>
            <div className="max-h-full w-full max-w-xl overflow-y-auto rounded-sm bg-[#FFFEFB] px-7 py-10 shadow-[0_50px_70px_-40px_rgba(80,40,30,0.55)] sm:px-12">
              <p className="font-cormorant text-3xl italic text-[#2F201E]" style={{ animation: "line-in 0.8s both" }}>
                {letterTitle}
              </p>
              <div className="mt-5 space-y-4 font-cormorant text-xl leading-[1.65] text-[#3B2A28] sm:text-2xl">
                {paragraphs.map((p, i) => (
                  <p key={i} style={{ animation: `line-in 0.9s ${0.6 + i * 0.9}s both` }}>
                    {p}
                  </p>
                ))}
              </div>
              {from && (
                <p
                  className="mt-6 text-right font-cormorant text-xl italic text-[#9C6B5E]"
                  style={{ animation: `line-in 0.9s ${0.6 + paragraphs.length * 0.9}s both` }}
                >
                  — {from}
                </p>
              )}
              <div className="mt-8 text-center" style={{ animation: `line-in 0.9s ${1 + paragraphs.length * 0.9}s both` }}>
                <button
                  type="button"
                  onClick={() => setStage("ask")}
                  className="min-h-[52px] rounded-full px-8 text-[13px] uppercase tracking-[0.22em] text-white"
                  style={{ backgroundColor: wax }}
                >
                  đọc xong rồi
                </button>
              </div>
            </div>
          </div>
        )}

        {stage === "ask" && (
          <div className="flex h-full flex-col items-center justify-center gap-6 px-6 text-center" style={{ background: paper }}>
            <p className="font-cormorant text-5xl font-light italic leading-tight text-[#2F201E] sm:text-6xl">
              Mình bên nhau nhé, {to}?
            </p>
            <div className="relative h-44 w-full max-w-sm">
              <button
                type="button"
                onClick={() => setStage("yes")}
                className="absolute left-[6%] top-1/2 min-h-[56px] -translate-y-1/2 rounded-full px-9 text-[13px] uppercase tracking-[0.22em] text-white shadow-lg"
                style={{ backgroundColor: wax }}
              >
                đồng ý
              </button>
              <button
                type="button"
                onPointerEnter={dodge}
                onClick={dodge}
                className="absolute min-h-[44px] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full border border-[#D8C2B6] px-5 text-[13px] text-[#9C6B5E] transition-all duration-300"
                style={{ left: `${noPos.x}%`, top: `${noPos.y}%` }}
              >
                {NO_LABELS[dodges % NO_LABELS.length]}
              </button>
            </div>
          </div>
        )}

        {stage === "yes" && (
          <div
            className="relative flex h-full flex-col items-center justify-center gap-5 px-8 text-center text-[#FFF2EE]"
            style={{ background: "radial-gradient(ellipse 120% 70% at 50% 40%, #8E1426 0%, #4A0510 60%, #24020A 100%)" }}
          >
            <Confetti count={48} colors={["#E9CF8E", "#F6C9CF", "#FFFFFF", "#E36A6E"]} />
            <span
              aria-hidden
              className="relative block h-28 w-28 rounded-full"
              style={{
                background: "radial-gradient(circle at 34% 28%, #FFE2DA 0%, #F09A92 30%, #B42A3A 70%, #5A0814 100%)",
                boxShadow: "inset -12px -16px 30px rgba(0,0,0,0.4), 0 30px 40px -20px rgba(0,0,0,0.7)",
                animation: "premium-bob 3.5s ease-in-out infinite",
              }}
            />
            <p className="relative font-cormorant text-6xl font-light italic leading-none">{to} đồng ý.</p>
            <p className="relative max-w-sm text-sm leading-relaxed text-[#FFF2EE]/75">
              {from ? `${from} sẽ vui lắm. ` : ""}Ngày đầu tiên của hai người: hôm nay.
            </p>
            <GoldButton className="relative mt-2" onClick={() => document.getElementById("more")?.scrollIntoView({ behavior: "smooth" })}>
              xem tiếp
            </GoldButton>
          </div>
        )}
      </section>

      {/* AFTER YES: the rest of the story. Always mounted (just hidden) so the Spotify player keeps one stable container. */}
      <div id="more" className={stage === "yes" ? "" : "hidden"} style={{ backgroundColor: shadeHex(wax, -0.14) }}>
          <section className="overflow-hidden px-6 py-20">
            <Reveal>
              <PhotoBook
                photos={photos}
                title="những ngày trước đó"
                coupleNames={coupleNames}
                caption="Từng ngày nhỏ, dẫn đến hôm nay."
                burgundy={shadeHex(wax, -0.02)}
                gold={gold}
              />
            </Reveal>
          </section>
          <section className="px-6 py-20">
            <Reveal>
              <SectionHead eyebrow="hành trình" title="Từ lúc ấy đến giờ" accent={gold} />
            </Reveal>
            <PremiumTimeline milestones={milestones} accent={gold} />
          </section>
          <section className="px-6 pb-20 pt-6">
            <Reveal>
              <SectionHead eyebrow="giai điệu" title="Bài hát của mình" accent={gold} />
            </Reveal>
            <Reveal delay={100}>
              <SongPanel trackId={trackId} containerRef={spotifyRef} opened={opened} title={songTitle} artist={songArtist} accent={gold} />
            </Reveal>
          </section>
          <footer className="px-6 py-14 text-center">
            <p className="font-cormorant text-4xl font-light italic" style={{ color: gold }}>
              Từ hôm nay, mình là của nhau
            </p>
            <p className="mt-2 text-sm text-white/70">{coupleNames}</p>
          </footer>
      </div>

      {slug && (
        <Link
          href={`/site/${slug}/manage`}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-2.5 text-xs text-white shadow-lg transition-opacity hover:opacity-90"
          style={{ backgroundColor: wax }}
        >
          ✎ chỉnh sửa
        </Link>
      )}
    </main>
  );
}
