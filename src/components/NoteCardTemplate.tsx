"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { extractSpotifyTrackId } from "@/lib/spotify";
import type { SitePhoto, SiteTheme } from "@/lib/types";

export type NoteCardTemplateProps = {
  slug?: string;
  coupleNames: string;
  theme: SiteTheme;
  message: string;
  photo?: SitePhoto;
  envelopeImage?: string;
  /** Torn-paper + wax-seal artwork used as the opened letter's background. */
  letterImage?: string;
  songTitle?: string;
  songArtist?: string;
  songUrl?: string;
  milestoneDate?: string;
  milestoneLabel?: string;
  topBar?: ReactNode;
};

const SPARKLE_ICONS = ["🩷", "✨", "🎀"];

// Hand-picked jagged points so the letter card reads as torn deckle-edge
// paper instead of a clean rectangle — mirrors the "letter.pink" moodboard.
const TORN_EDGE_CLIP =
  "polygon(0% 4%,5% 0%,10% 3%,15% 0%,20% 4%,25% 1%,30% 4%,35% 0%,40% 3%,45% 0%,50% 4%,55% 1%,60% 4%,65% 0%,70% 3%,75% 0%,80% 4%,85% 1%,90% 4%,95% 0%,100% 3%,100% 97%,95% 100%,90% 96%,85% 100%,80% 97%,75% 100%,70% 96%,65% 100%,60% 97%,55% 100%,50% 96%,45% 100%,40% 97%,35% 100%,30% 96%,25% 100%,20% 97%,15% 100%,10% 96%,5% 100%,0% 97%)";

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

type LetterCardProps = {
  letterImage?: string;
  theme: SiteTheme;
  coupleNames: string;
  message: string;
  photo?: SitePhoto;
  formattedDate: string | null;
  milestoneLabel: string;
  songTitle?: string;
  songArtist?: string;
};

function LetterContent({
  theme,
  coupleNames,
  message,
  photo,
  formattedDate,
  milestoneLabel,
  songTitle,
  songArtist,
}: Omit<LetterCardProps, "letterImage">) {
  return (
    <>
      {photo?.url && (
        <div className="mx-auto mb-3 w-[80%]">
          <div
            className="overflow-hidden rounded-sm border-[8px] bg-white shadow-lg"
            style={{ borderColor: "#fff", boxShadow: `0 12px 30px ${theme.primary}33` }}
          >
            {photo.type === "video" ? (
              <video src={photo.url} controls playsInline className="block w-full" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={photo.url} alt="" className="block w-full object-cover" />
            )}
          </div>
          {/* scalloped lace trim + ribbon + pearl accents under the photo */}
          <div
            className="mx-auto -mt-1 h-3 w-[94%]"
            style={{
              backgroundImage: `radial-gradient(circle at 7px 0, transparent 7px, ${theme.accent} 7.5px)`,
              backgroundSize: "14px 14px",
              backgroundRepeat: "repeat-x",
              backgroundPosition: "top",
            }}
          />
          <div className="mt-2 flex items-center justify-center gap-3 text-base">
            <span>🎀</span>
            <span style={{ color: theme.primary }}>⚬ ⚬ ⚬</span>
            <span>🎀</span>
          </div>
        </div>
      )}

      <p className="mb-3 text-[11px] uppercase tracking-[0.3em]" style={{ color: `${theme.primary}99` }}>
        {coupleNames}
      </p>

      <p
        className="mb-8 text-3xl font-semibold italic leading-snug sm:text-4xl"
        style={{ color: theme.primary }}
      >
        {message}
      </p>

      {formattedDate && (
        <div className="inline-flex flex-col items-center gap-1">
          <span className="text-[10px] uppercase tracking-[0.25em]" style={{ color: `${theme.primary}99` }}>
            {milestoneLabel}
          </span>
          <span
            className="rounded-full border px-5 py-1.5 text-sm font-medium tracking-[0.15em]"
            style={{ borderColor: theme.primary, color: theme.primary }}
          >
            {formattedDate}
          </span>
        </div>
      )}

      {(songTitle || songArtist) && (
        <p className="mt-8 text-xs tracking-wide" style={{ color: `${theme.primary}88` }}>
          ♪ {songTitle}
          {songArtist ? ` — ${songArtist}` : ""}
        </p>
      )}
    </>
  );
}

function LetterCard(props: LetterCardProps) {
  const { letterImage, theme } = props;

  if (letterImage) {
    return (
      <div className="relative mx-auto w-full max-w-[420px] transition-all duration-700">
        <div
          className="relative w-full bg-cover bg-center bg-no-repeat shadow-2xl"
          style={{ aspectRatio: "736 / 1308", backgroundImage: `url(${letterImage})` }}
        >
          <div className="absolute inset-x-[11%] top-[23%] bottom-[9%] overflow-y-auto text-center">
            <LetterContent {...props} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative mx-auto w-full max-w-[480px] transition-all duration-700">
      <div style={{ filter: "drop-shadow(0 18px 36px rgba(0,0,0,.18))" }}>
        <div
          className="relative px-7 pb-12 pt-14 text-center sm:px-10"
          style={{ backgroundColor: "#FFFDFA", clipPath: TORN_EDGE_CLIP }}
        >
          {/* rose-gold wax seal overlapping the torn top edge */}
          <div
            className="absolute left-1/2 top-0 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 -rotate-6 items-center justify-center rounded-full text-xl italic shadow-md"
            style={{
              background: `radial-gradient(circle at 35% 30%, #f6c9d6, ${theme.primary})`,
              boxShadow:
                "inset 0 -3px 5px rgba(0,0,0,.2), inset 0 2px 3px rgba(255,255,255,.6), 0 4px 10px rgba(0,0,0,.25)",
              color: "#fff",
              fontFamily: "var(--font-cormorant)",
            }}
          >
            &amp;
          </div>

          <LetterContent {...props} />
        </div>
      </div>
    </div>
  );
}

export function NoteCardTemplate({
  slug,
  coupleNames,
  theme,
  message,
  photo,
  envelopeImage,
  letterImage,
  songTitle,
  songArtist,
  songUrl,
  milestoneDate,
  milestoneLabel = "mốc kỷ niệm của tụi mình",
  topBar,
}: NoteCardTemplateProps) {
  const [opened, setOpened] = useState(false);
  const [sparkles, setSparkles] = useState<
    { id: number; icon: string; left: string; top: string; size: number; delay: number }[]
  >([]);

  const spotifyContainerRef = useRef<HTMLDivElement>(null);
  const spotifyControllerRef = useRef<SpotifyEmbedController | null>(null);
  const trackId = songUrl ? extractSpotifyTrackId(songUrl) : null;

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

  function openCard() {
    if (opened) return;
    setOpened(true);
    spotifyControllerRef.current?.play();
    const newSparkles = Array.from({ length: 18 }).map((_, i) => ({
      id: i,
      icon: SPARKLE_ICONS[Math.floor(Math.random() * SPARKLE_ICONS.length)],
      left: `${Math.random() * 90}vw`,
      top: `${Math.random() * 20 + 85}vh`,
      size: Math.round(Math.random() * 10 + 16),
      delay: i * 0.15,
    }));
    setSparkles(newSparkles);
  }

  const formattedDate = milestoneDate
    ? new Date(milestoneDate).toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
    : null;

  return (
    <main className="relative min-h-screen w-full overflow-hidden font-cormorant">
      <style>{`
        @keyframes nc-pulse { 0%, 100% { opacity: 1 } 50% { opacity: .55 } }
        @keyframes nc-float-up {
          0% { transform: translateY(0) translateX(0) scale(.8) rotate(0deg); opacity: 0 }
          20% { opacity: .9 }
          50% { transform: translateY(-200px) translateX(20px) scale(1.05) rotate(10deg) }
          80% { opacity: .8 }
          100% { transform: translateY(-420px) translateX(-15px) scale(1.1) rotate(-8deg); opacity: 0 }
        }
      `}</style>

      {topBar && <div className="relative z-20">{topBar}</div>}

      {trackId && (
        <div aria-hidden className="fixed bottom-0 left-0 h-px w-px overflow-hidden opacity-0">
          <div ref={spotifyContainerRef} />
        </div>
      )}

      <div
        className="fixed inset-0 z-0"
        style={{
          background: `linear-gradient(160deg, ${theme.accent} 0%, ${theme.primary}22 55%, ${theme.accent} 100%)`,
        }}
      />

      <div className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center px-4 py-16">
        {!opened ? (
          <div className="flex w-full max-w-[420px] flex-col items-center">
            <button
              type="button"
              onClick={openCard}
              className="relative w-full cursor-pointer overflow-visible transition-transform duration-500 hover:scale-105"
            >
              {envelopeImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={envelopeImage}
                  alt="Phong thư"
                  className="block w-full rounded-md shadow-2xl"
                />
              ) : (
                <div
                  className="relative aspect-[4/3] w-full rounded-md shadow-2xl"
                  style={{ backgroundColor: "#F5EEDE" }}
                >
                  {/* top flap: subtle tonal lift so it reads as folded paper */}
                  <div
                    className="absolute inset-x-0 top-0 h-[56%] opacity-70"
                    style={{
                      background: "linear-gradient(160deg, #FCF8EE, #F5EEDE)",
                      clipPath: "polygon(0 0, 100% 0, 50% 100%)",
                    }}
                  />
                  {/* all 4 fold creases meeting at the seal point (like the reference) */}
                  <svg
                    className="absolute inset-0 h-full w-full"
                    viewBox="0 0 100 75"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <g stroke="rgba(0,0,0,.16)" strokeWidth="0.5" fill="none">
                      <line x1="0" y1="0" x2="50" y2="42" />
                      <line x1="100" y1="0" x2="50" y2="42" />
                      <line x1="0" y1="75" x2="50" y2="42" />
                      <line x1="100" y1="75" x2="50" y2="42" />
                    </g>
                  </svg>
                  {/* wax seal at the point where every fold meets */}
                  <div
                    className="absolute left-1/2 top-[56%] flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-2xl italic shadow-md"
                    style={{
                      background: `radial-gradient(circle at 35% 28%, ${theme.primary}ee, ${theme.primary})`,
                      boxShadow:
                        "inset 0 -4px 6px rgba(0,0,0,.22), inset 0 3px 4px rgba(255,255,255,.55), 0 6px 14px rgba(0,0,0,.28)",
                      color: "#fff",
                      fontFamily: "var(--font-cormorant)",
                    }}
                  >
                    &amp;
                  </div>
                </div>
              )}
            </button>
            <p
              className="mt-8 rounded-full bg-white/70 px-8 py-2 text-center text-xl font-medium tracking-widest shadow-sm backdrop-blur-sm"
              style={{ color: theme.primary, animation: "nc-pulse 2.2s ease-in-out infinite" }}
            >
              Nhấn để mở thiệp
            </p>
          </div>
        ) : (
          <LetterCard
            letterImage={letterImage}
            theme={theme}
            coupleNames={coupleNames}
            message={message}
            photo={photo}
            formattedDate={formattedDate}
            milestoneLabel={milestoneLabel}
            songTitle={songTitle}
            songArtist={songArtist}
          />
        )}
      </div>

      {sparkles.map((s) => (
        <div
          key={s.id}
          className="pointer-events-none fixed z-50"
          style={{
            left: s.left,
            top: s.top,
            fontSize: s.size,
            opacity: 0,
            animation: "nc-float-up 6s ease-in-out forwards",
            animationDelay: `${s.delay}s`,
          }}
        >
          {s.icon}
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
