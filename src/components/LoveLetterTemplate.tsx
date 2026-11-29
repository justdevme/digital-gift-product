"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { shadeHex } from "@/lib/color";
import { extractSpotifyTrackId } from "@/lib/spotify";
import type { Milestone, SiteTheme } from "@/lib/types";

export type LoveLetterTemplateProps = {
  slug?: string;
  coupleNames: string;
  theme: SiteTheme;
  letterTitle: string;
  letterBody: string;
  backgroundImage?: string;
  envelopeImage?: string;
  sealImage?: string;
  songUrl?: string;
  /** Who is confessing — flips "anh"/"em" pronouns. Defaults to "female". */
  proposerGender?: "male" | "female";
  /** Shown after "Có" is confirmed, before the timeline. */
  celebrationVideo?: string;
  milestones?: Milestone[];
  topBar?: ReactNode;
};

type Stage = "closed" | "opening" | "open";

const HEART_ICONS = ["🤍", "✨", "♥️"];

type SpotifyEmbedController = {
  play: () => void;
  pause: () => void;
};

type SpotifyIframeApi = {
  createController: (
    element: HTMLElement,
    options: { uri: string; width?: string; height?: string },
    callback: (controller: SpotifyEmbedController) => void
  ) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void;
  }
}

export function LoveLetterTemplate({
  slug,
  theme,
  letterTitle,
  letterBody,
  backgroundImage,
  envelopeImage,
  sealImage,
  songUrl,
  proposerGender = "female",
  celebrationVideo,
  milestones = [],
  topBar,
}: LoveLetterTemplateProps) {
  const [stage, setStage] = useState<Stage>("closed");
  const [celebrating, setCelebrating] = useState(false);
  const [noPos, setNoPos] = useState<{ left: string; top: number }>({
    left: "55%",
    top: 0,
  });
  const [hearts, setHearts] = useState<
    { id: number; icon: string; left: string; top: string; size: number; delay: number }[]
  >([]);

  const groupRef = useRef<HTMLDivElement>(null);
  const noBtnRef = useRef<HTMLButtonElement>(null);
  const spotifyContainerRef = useRef<HTMLDivElement>(null);
  const spotifyControllerRef = useRef<SpotifyEmbedController | null>(null);
  const celebrationVideoRef = useRef<HTMLVideoElement>(null);

  const softAccent = shadeHex(theme.primary, 0.55);
  const darkAccent = shadeHex(theme.primary, -0.25);
  const trackId = songUrl ? extractSpotifyTrackId(songUrl) : null;

  const paragraphs = letterBody
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const sortedMilestones = [...milestones].sort((a, b) => a.date.localeCompare(b.date));

  const opened = stage !== "closed";

  const proposalText =
    proposerGender === "male"
      ? {
          question: "Em sẽ nắm lấy tay anh chứ?",
          celebrateTitle: "Anh biết là em sẽ đồng ý mà!",
          celebrateSubtitle: "Cảm ơn em vì đã đến bên anh 🤍",
        }
      : {
          question: "Anh sẽ nắm lấy tay em chứ?",
          celebrateTitle: "Em biết là anh sẽ đồng ý mà!",
          celebrateSubtitle: "Cảm ơn anh vì đã đến bên em 🤍",
        };

  useEffect(() => {
    if (!trackId || !spotifyContainerRef.current) return;
    const container = spotifyContainerRef.current;

    function createController(api: SpotifyIframeApi) {
      api.createController(
        container,
        { uri: `spotify:track:${trackId}`, width: "100%", height: "80" },
        (controller) => {
          spotifyControllerRef.current = controller;
        }
      );
    }

    const existingScript = document.getElementById("spotify-iframe-api");
    if (existingScript) {
      window.onSpotifyIframeApiReady = createController;
      return;
    }
    window.onSpotifyIframeApiReady = createController;
    const script = document.createElement("script");
    script.id = "spotify-iframe-api";
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    document.body.appendChild(script);
  }, [trackId]);

  function openEnvelope() {
    if (stage !== "closed") return;
    setStage("opening");
    window.setTimeout(() => setStage("open"), 800);
    spotifyControllerRef.current?.play();
  }

  function dodgeNo() {
    const group = groupRef.current;
    const btn = noBtnRef.current;
    if (!group || !btn) return;
    const maxX = Math.max(0, group.offsetWidth - btn.offsetWidth);
    const randomX = Math.floor(Math.random() * maxX);
    const randomY = Math.floor(Math.random() * 80) - 40;
    setNoPos({ left: `${randomX}px`, top: randomY });
  }

  function confirmYes() {
    const newHearts = Array.from({ length: 35 }).map((_, i) => ({
      id: i,
      icon: HEART_ICONS[Math.floor(Math.random() * HEART_ICONS.length)],
      left: `${Math.random() * 90}vw`,
      top: `${Math.random() * 20 + 85}vh`,
      size: Math.round(Math.random() * 12 + 18),
      delay: i * 0.2,
    }));
    spotifyControllerRef.current?.pause();
    // flushSync mounts the <video> synchronously so play() below still runs
    // inside this click handler — needed for browsers to allow sound.
    flushSync(() => {
      setHearts(newHearts);
      setCelebrating(true);
    });
    const video = celebrationVideoRef.current;
    if (video) {
      video.muted = false;
      video.volume = 1;
      video.play().catch((err) => console.warn("[love-letter] video autoplay blocked:", err));
    }
  }

  useEffect(() => {
    if (celebrating) celebrationVideoRef.current?.play().catch(() => {});
  }, [celebrating]);

  return (
    <main className="relative min-h-screen w-full overflow-hidden font-cormorant">
      <style>{`
        @keyframes ll-pulse { 0%, 100% { opacity: 1 } 50% { opacity: .55 } }
        @keyframes ll-float-up {
          0% { transform: translateY(0) translateX(0) scale(.8) rotate(0deg); opacity: 0 }
          20% { opacity: .9 }
          50% { transform: translateY(-200px) translateX(25px) scale(1.1) rotate(15deg) }
          80% { opacity: .8 }
          100% { transform: translateY(-450px) translateX(-20px) scale(1.2) rotate(-10deg); opacity: 0 }
        }
      `}</style>

      {topBar && <div className="relative z-20">{topBar}</div>}

      {trackId && (
        <div
          aria-hidden
          className="fixed bottom-0 left-0 h-px w-px overflow-hidden opacity-0"
        >
          <div ref={spotifyContainerRef} />
        </div>
      )}

      <div
        className="fixed inset-0 z-0"
        style={{
          backgroundColor: theme.accent || "#f4f1eb",
          backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <div className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-4 py-16">
        {!opened && (
          <div
            className="flex w-full max-w-[600px] flex-col items-center transition-all duration-700"
            style={{ opacity: stage === "closed" ? 1 : 0 }}
          >
            <button
              type="button"
              onClick={openEnvelope}
              className="w-full max-w-[600px] cursor-pointer overflow-hidden rounded-lg shadow-2xl transition-transform duration-700 hover:scale-105"
              style={{ backgroundColor: "#fdfcf9" }}
            >
              {envelopeImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={envelopeImage} alt="Phong thư" className="block w-full" />
              ) : (
                <div
                  className="relative aspect-[4/3] w-full border-8"
                  style={{ backgroundColor: theme.accent, borderColor: darkAccent }}
                >
                  <div
                    className="absolute inset-x-0 top-0 h-1/2"
                    style={{
                      backgroundColor: softAccent,
                      clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                    }}
                  />
                  <div
                    className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-white shadow-md"
                    style={{ backgroundColor: theme.primary }}
                  >
                    ♡
                  </div>
                </div>
              )}
            </button>
            <p
              className="mt-8 rounded-full bg-white/60 px-8 py-2 text-center text-xl font-medium tracking-widest text-stone-600 shadow-sm backdrop-blur-sm"
              style={{ animation: "ll-pulse 2.2s ease-in-out infinite" }}
            >
              Nhấn vào để mở thư
            </p>
          </div>
        )}

        {opened && (
          <div
            className="relative mx-auto w-full transition-all duration-700"
            style={{
              maxWidth: celebrating ? "880px" : "768px",
              opacity: stage === "open" ? 1 : 0,
              transform: stage === "open" ? "translateY(0)" : "translateY(50px)",
            }}
          >
            <div
              className="absolute left-1/2 top-[-56px] z-10 h-28 w-28 -translate-x-1/2 overflow-hidden rounded-full border-[3px] bg-white shadow-md"
              style={{ borderColor: "#FAF6F0" }}
            >
              {sealImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={sealImage} alt="Con dấu" className="h-full w-full scale-110 object-cover" />
              ) : (
                <div
                  className="flex h-full w-full items-center justify-center text-3xl text-white"
                  style={{ backgroundColor: theme.primary }}
                >
                  ♡
                </div>
              )}
            </div>

            <div
              className="rounded border px-8 py-12 text-[#5a4a42] shadow-2xl sm:px-16"
              style={{ backgroundColor: "#FAF6F0", borderColor: "#e8dccb" }}
            >
              {!celebrating ? (
                <div className="mt-7 text-[18px] leading-[2.2]">
                  <p className="mb-8 text-center text-3xl font-semibold italic text-[#6a5a52] sm:text-4xl">
                    {letterTitle}
                  </p>
                  {paragraphs.length > 0 ? (
                    paragraphs.map((p, i) => (
                      <p key={i} className="mb-5 text-justify">
                        {p}
                      </p>
                    ))
                  ) : (
                    <p className="mb-5 text-justify italic text-[#5a4a42]/50">
                      chưa có nội dung thư...
                    </p>
                  )}

                  <p
                    className="mb-12 text-center text-[26px] font-semibold italic sm:text-[32px]"
                    style={{ color: theme.primary }}
                  >
                    {proposalText.question}
                  </p>

                  <div ref={groupRef} className="relative flex h-16 justify-center gap-6">
                    <button
                      type="button"
                      onClick={confirmYes}
                      className="rounded-full px-11 py-2 text-2xl font-medium tracking-wide text-white shadow-md transition-opacity hover:opacity-90"
                      style={{ backgroundColor: theme.primary }}
                    >
                      Có
                    </button>
                    <button
                      ref={noBtnRef}
                      type="button"
                      onMouseEnter={dodgeNo}
                      onTouchStart={dodgeNo}
                      onClick={dodgeNo}
                      className="absolute rounded-full border px-10 py-2 text-2xl font-medium transition-[left,top] duration-300 ease-out hover:opacity-90"
                      style={{
                        left: noPos.left,
                        top: noPos.top,
                        borderColor: theme.primary,
                        color: theme.primary,
                        backgroundColor: "transparent",
                      }}
                    >
                      Không
                    </button>
                  </div>
                </div>
              ) : (
                <div className="px-1 py-10 text-center sm:px-4">
                  <p
                    className="mb-4 text-4xl font-semibold italic sm:text-5xl"
                    style={{ color: theme.primary }}
                  >
                    {proposalText.celebrateTitle}
                  </p>
                  <p className="mb-10 text-2xl text-[#6a5a52]">
                    {proposalText.celebrateSubtitle}
                  </p>

                  {celebrationVideo && (
                    <div className="mx-auto mb-10 max-w-[640px] overflow-hidden rounded-lg border shadow-lg" style={{ borderColor: "#e8dccb" }}>
                      <video
                        ref={celebrationVideoRef}
                        src={celebrationVideo}
                        controls
                        playsInline
                        className="block w-full bg-black"
                      />
                    </div>
                  )}

                  {sortedMilestones.length > 0 && (
                    <div className="mx-auto max-w-[480px] pt-2 text-left">
                      <p
                        className="mb-5 text-center text-xs uppercase tracking-[0.2em]"
                        style={{ color: theme.primary }}
                      >
                        hành trình của chúng mình
                      </p>
                      <div className="relative pl-6">
                        <div
                          className="absolute left-[5px] top-1 bottom-1 w-px"
                          style={{ backgroundColor: theme.primary }}
                        />
                        <div className="space-y-5">
                          {sortedMilestones.map((m) => (
                            <div key={m.id} className="relative">
                              <div
                                className="absolute -left-6 top-1 h-3 w-3 rounded-full border-2"
                                style={{ backgroundColor: theme.primary, borderColor: "#FAF6F0" }}
                              />
                              <p className="text-[13px]" style={{ color: theme.primary }}>
                                {new Date(m.date).toLocaleDateString("vi-VN")}
                              </p>
                              <p className="text-lg font-medium text-[#5a4a42]">{m.title}</p>
                              {m.description && (
                                <p className="text-sm text-[#5a4a42]/70">{m.description}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {hearts.map((h) => (
        <div
          key={h.id}
          className="pointer-events-none fixed z-50"
          style={{
            left: h.left,
            top: h.top,
            fontSize: h.size,
            opacity: 0,
            animation: `ll-float-up 6s ease-in-out forwards`,
            animationDelay: `${h.delay}s`,
            filter: "drop-shadow(0 4px 6px rgba(0,0,0,.05))",
          }}
        >
          {h.icon}
        </div>
      ))}

      {slug && (
        <Link
          href={`/site/${slug}/manage`}
          className="fixed bottom-5 right-5 z-20 flex items-center gap-2 rounded-full px-4 py-2.5 text-xs text-white transition-opacity hover:opacity-90"
          style={{ backgroundColor: theme.primary }}
        >
          ✎ chỉnh sửa
        </Link>
      )}
    </main>
  );
}
