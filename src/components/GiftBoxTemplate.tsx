"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { shadeHex } from "@/lib/color";
import { extractSpotifyTrackId } from "@/lib/spotify";
import { FlowerVase } from "@/components/FlowerVase";
import type { FlowerItem, SitePhoto, SiteSong, SiteTheme } from "@/lib/types";

export type GiftBoxTemplateProps = {
  slug?: string;
  coupleNames: string;
  theme: SiteTheme;
  songs?: SiteSong[];
  voiceMessageUrl?: string;
  bouquet?: FlowerItem[];
  bouquetNote?: string;
  bouquetNoteColor?: string;
  photos?: SitePhoto[];
  topBar?: ReactNode;
};

type Stage = "sky" | "landing" | "open";

const STAR_COUNT = 18;

function seededStars(count: number) {
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    left: `${(i * 37 + 11) % 96}%`,
    top: `${(i * 53 + 7) % 70}%`,
    size: 10 + ((i * 17) % 14),
    delay: (i % 6) * 0.35,
    duration: 2.4 + (i % 4) * 0.5,
  }));
}

function polaroidRotation(i: number) {
  const seq = [-6, 4, -3, 7, -8, 2, 5, -4];
  return seq[i % seq.length];
}

export function GiftBoxTemplate({
  slug,
  coupleNames,
  theme,
  songs = [],
  voiceMessageUrl,
  bouquet = [],
  bouquetNote = "",
  bouquetNoteColor,
  photos = [],
  topBar,
}: GiftBoxTemplateProps) {
  const [stage, setStage] = useState<Stage>("sky");
  const stars = useMemo(() => seededStars(STAR_COUNT), []);

  const softAccent = shadeHex(theme.primary, 0.6);
  const darkAccent = shadeHex(theme.primary, -0.2);
  const opened = stage === "open";

  function goToLanding() {
    if (stage === "sky") setStage("landing");
  }

  function openBox() {
    if (stage === "landing") setStage("open");
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden font-cormorant">
      <style>{`
        @keyframes gb-bob { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-14px) } }
        @keyframes gb-twinkle { 0%, 100% { opacity: .2; transform: scale(.8) } 50% { opacity: 1; transform: scale(1.1) } }
        @keyframes gb-pulse { 0%, 100% { opacity: 1 } 50% { opacity: .5 } }
        @keyframes gb-sway { 0%, 100% { transform: rotate(-3deg) } 50% { transform: rotate(3deg) } }
      `}</style>

      {topBar && <div className="relative z-30">{topBar}</div>}

      {!opened && (
        <button
          type="button"
          onClick={stage === "sky" ? goToLanding : openBox}
          className="relative flex h-screen w-full cursor-pointer flex-col items-center justify-center overflow-hidden border-0 p-0 text-left"
          style={{
            background: `linear-gradient(180deg, ${softAccent} 0%, #fef8f0 55%, #fef8f0 100%)`,
          }}
        >
          {/* stars */}
          {stars.map((s) => (
            <span
              key={s.id}
              className="absolute text-pink-400"
              style={{
                left: s.left,
                top: s.top,
                fontSize: s.size,
                animation: `gb-twinkle ${s.duration}s ease-in-out infinite`,
                animationDelay: `${s.delay}s`,
              }}
            >
              ★
            </span>
          ))}

          {/* striped watercolor hills */}
          <div className="absolute inset-x-0 bottom-0 h-[45%]">
            <div
              className="absolute inset-0"
              style={{
                background: `repeating-linear-gradient(100deg, ${theme.primary}33 0px, ${theme.primary}33 14px, ${theme.accent}55 14px, ${theme.accent}55 28px, #ffffff 28px, #ffffff 40px)`,
                clipPath: "polygon(0 40%, 100% 15%, 100% 100%, 0% 100%)",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background: `repeating-linear-gradient(80deg, ${theme.primary}44 0px, ${theme.primary}44 12px, ${theme.accent}66 12px, ${theme.accent}66 26px, #fffdf9 26px, #fffdf9 36px)`,
                clipPath: "polygon(0 70%, 100% 55%, 100% 100%, 0% 100%)",
                opacity: 0.9,
              }}
            />
          </div>

          {/* box + parachute */}
          <div
            className="relative z-10 flex flex-col items-center transition-all duration-[1200ms] ease-out"
            style={{
              transform:
                stage === "sky" ? "translateY(-12%)" : "translateY(6%) scale(1.05)",
            }}
          >
            {stage === "landing" && (
              <div
                className="mb-1 rounded-full bg-white/80 px-4 py-1 text-xs uppercase tracking-[0.2em] shadow-sm backdrop-blur-sm transition-opacity duration-700"
                style={{ color: theme.primary }}
              >
                for my love
              </div>
            )}

            {stage === "landing" && (
              <div
                className="relative mb-[-8px] h-16 w-32"
                style={{ animation: "gb-sway 3s ease-in-out infinite", transformOrigin: "bottom center" }}
              >
                <div
                  className="absolute inset-x-0 top-0 h-16 rounded-t-full"
                  style={{
                    background: `repeating-linear-gradient(90deg, ${theme.primary} 0, ${theme.primary} 8px, #ffffff 8px, #ffffff 16px)`,
                  }}
                />
                <div
                  className="absolute left-2 top-14 h-6 w-px bg-stone-400"
                  style={{ transform: "rotate(8deg)" }}
                />
                <div
                  className="absolute right-2 top-14 h-6 w-px bg-stone-400"
                  style={{ transform: "rotate(-8deg)" }}
                />
              </div>
            )}

            <div
              className="relative flex h-28 w-28 flex-col items-center justify-center rounded-md border-4 text-center shadow-xl sm:h-32 sm:w-32"
              style={{
                backgroundColor: "#c98a52",
                borderColor: darkAccent,
                animation: stage === "sky" ? "gb-bob 3.4s ease-in-out infinite" : undefined,
              }}
            >
              <div
                className="absolute inset-y-0 left-1/2 w-2 -translate-x-1/2"
                style={{ backgroundColor: theme.primary }}
              />
              <div
                className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2"
                style={{ backgroundColor: theme.primary }}
              />
              <div className="relative z-10 rounded-sm bg-[#fdf6ec] px-2 py-1 text-[11px] font-medium leading-tight text-stone-700 shadow-sm">
                {coupleNames || "My Love"}
              </div>
            </div>
          </div>

          <p
            className="relative z-10 mt-8 rounded-full bg-white/70 px-7 py-2 text-center text-lg tracking-widest text-stone-600 shadow-sm backdrop-blur-sm sm:text-xl"
            style={{ animation: "gb-pulse 2.2s ease-in-out infinite" }}
          >
            {stage === "sky" ? "chạm để nhận quà" : "chạm để mở hộp"}
          </p>
        </button>
      )}

      {opened && (
        <div
          className="relative z-10 mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-10 px-4 py-14 transition-all duration-700 sm:px-6"
          style={{ opacity: 1 }}
        >
          {/* OUR SONGS ticket */}
          <section>
            <div
              className="mb-4 rounded-t-lg border-2 border-b-0 px-6 py-4"
              style={{ borderColor: theme.primary, backgroundColor: "#fdfaf4" }}
            >
              <p
                className="text-center text-2xl font-semibold tracking-[0.3em]"
                style={{ color: theme.primary }}
              >
                OUR SONGS
              </p>
              <div className="mt-3 flex items-center justify-between text-xs text-stone-500">
                <span>TO: {coupleNames || "người ấy của tôi"}</span>
                <span>{songs.length} bài hát</span>
              </div>
              <div
                className="mt-3 h-8 w-full"
                style={{
                  background:
                    "repeating-linear-gradient(90deg, #2b2b2b 0px, #2b2b2b 2px, transparent 2px, transparent 5px)",
                }}
              />
            </div>

            <div className="space-y-3">
              {songs.length === 0 && (
                <p className="rounded-md border border-dashed px-4 py-6 text-center text-sm text-stone-400" style={{ borderColor: theme.primary }}>
                  chưa có bài hát nào được thêm vào
                </p>
              )}
              {songs.map((song) => {
                const trackId = extractSpotifyTrackId(song.url);
                return (
                  <div
                    key={song.id}
                    className="overflow-hidden rounded-lg border shadow-sm"
                    style={{ borderColor: "#e7d9ce" }}
                  >
                    <div
                      className="flex items-center justify-between px-4 py-3"
                      style={{ backgroundColor: theme.primary }}
                    >
                      <div className="text-white">
                        <p className="text-base font-medium leading-tight">{song.title || "Chưa đặt tên"}</p>
                        <p className="text-xs opacity-80">{song.artist}</p>
                      </div>
                      {song.url && (
                        <a
                          href={song.url}
                          target="_blank"
                          rel="noreferrer"
                          className="shrink-0 rounded-full bg-white/15 px-3 py-1 text-[11px] text-white hover:bg-white/25"
                        >
                          Spotify ↗
                        </a>
                      )}
                    </div>
                    {trackId && (
                      <iframe
                        title={song.title}
                        src={`https://open.spotify.com/embed/track/${trackId}`}
                        width="100%"
                        height="80"
                        style={{ border: 0 }}
                        allow="encrypted-media"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* bouquet + voice message */}
          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <FlowerVase
              flowers={bouquet}
              primaryColor={theme.primary}
              accentColor={theme.accent}
              note={bouquetNote}
              noteColor={bouquetNoteColor}
            />
            <div
              className="flex flex-col justify-center rounded-lg border px-5 py-6"
              style={{ borderColor: "#e7d9ce", backgroundColor: "#fdfaf4" }}
            >
              <p
                className="mb-3 text-xs uppercase tracking-[0.25em]"
                style={{ color: theme.primary }}
              >
                voice
              </p>
              {voiceMessageUrl ? (
                <audio controls src={voiceMessageUrl} className="w-full" />
              ) : (
                <p className="text-sm italic text-stone-400">chưa có lời nhắn thoại</p>
              )}
            </div>
          </section>

          {/* photo gallery */}
          <section>
            <p
              className="mb-5 text-center text-xs uppercase tracking-[0.25em]"
              style={{ color: theme.primary }}
            >
              khoảnh khắc của chúng mình
            </p>
            {photos.length === 0 ? (
              <p className="text-center text-sm italic text-stone-400">chưa có ảnh nào</p>
            ) : (
              <div className="flex flex-wrap justify-center gap-6">
                {photos.map((photo, i) => (
                  <div
                    key={photo.id}
                    className="w-40 bg-white p-2 pb-6 shadow-md transition-transform hover:z-10 hover:scale-105"
                    style={{ transform: `rotate(${polaroidRotation(i)}deg)` }}
                  >
                    {photo.type === "video" ? (
                      <video src={photo.url} controls className="aspect-square w-full bg-black object-cover" />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={photo.url} alt="" className="aspect-square w-full object-cover" />
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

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
