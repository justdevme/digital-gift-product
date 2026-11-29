"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { shadeHex } from "@/lib/color";
import { FlowerVase } from "@/components/FlowerVase";
import { LetterEnvelope } from "@/components/LetterEnvelope";
import { Reveal } from "@/components/Reveal";
import { extractSpotifyTrackId } from "@/lib/spotify";
import { useSpotifyController } from "@/lib/useSpotifyController";
import type { FlowerItem, Milestone, SitePhoto, SiteTheme } from "@/lib/types";

export type CoupleTemplateProps = {
  slug?: string;
  coupleNames: string;
  startDate: string;
  theme: SiteTheme;
  letterTitle: string;
  letterBody: string;
  songTitle: string;
  songArtist: string;
  songUrl: string;
  photos: SitePhoto[];
  milestones: Milestone[];
  bouquet: FlowerItem[];
  bouquetNote: string;
  bouquetNoteColor: string;
  topBar?: ReactNode;
};

function getDaysTogether(from: Date) {
  const now = new Date();
  const diffMs = now.getTime() - from.getTime();
  const totalDays = Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
  const years = Math.floor(totalDays / 365);
  const months = Math.floor((totalDays % 365) / 30);
  const days = totalDays - years * 365 - months * 30;
  return { years, months, days };
}

const NAV_ITEMS = [
  { id: "album", label: "album" },
  { id: "letter", label: "thư" },
  { id: "music", label: "nhạc" },
  { id: "flowers", label: "hoa" },
  { id: "timeline", label: "timeline" },
];

export function CoupleTemplate({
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
  bouquet,
  bouquetNote,
  bouquetNoteColor,
  milestones,
  topBar,
}: CoupleTemplateProps) {
  const [letterOpen, setLetterOpen] = useState(false);
  const start = new Date(startDate);
  const { years, months, days } = getDaysTogether(start);
  const primaryDark = shadeHex(theme.primary, -0.15);
  const primarySoft = shadeHex(theme.primary, 0.1);
  const placeholders: SitePhoto[] = Array.from(
    { length: Math.max(0, 4 - photos.length) },
    (_, i) => ({ id: `placeholder-${i}`, url: "" })
  );
  const slots = [...photos, ...placeholders];
  const trackId = extractSpotifyTrackId(songUrl);
  const sortedMilestones = [...milestones].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const { containerRef: spotifyRef, play: playSong } = useSpotifyController(trackId);

  function handleOpenLetter() {
    setLetterOpen(true);
    playSong();
  }

  return (
    <main className="min-h-full flex flex-col scroll-smooth">
      {topBar}
      <header className="flex items-center justify-between px-6 py-4 border-b border-wine-200 bg-cream sticky top-0 z-10">
        <span
          className="font-voice text-lg tracking-wide"
          style={{ color: theme.primary }}
        >
          {coupleNames.toLowerCase()}
        </span>
        <nav className="hidden gap-5 text-xs text-wine-500 sm:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="hover:text-wine-700 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      <section
        className="px-6 py-14 text-center"
        style={{ backgroundColor: theme.primary }}
      >
        <p
          className="text-[11px] tracking-[0.3em] uppercase mb-3"
          style={{ color: theme.accent }}
        >
          love story
        </p>
        <h1 className="font-voice text-3xl text-white mb-4">{coupleNames}</h1>
        <div className="flex justify-center gap-3 mb-2">
          {[
            { value: years, label: "năm" },
            { value: months, label: "tháng" },
            { value: days, label: "ngày" },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-lg px-4 py-2 min-w-[64px]"
              style={{ backgroundColor: primarySoft }}
            >
              <div className="text-xl text-white font-medium">{item.value}</div>
              <div className="text-[10px]" style={{ color: theme.accent }}>
                {item.label}
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs mt-2" style={{ color: theme.accent }}>
          bên nhau từ {start.toLocaleDateString("vi-VN")}
        </p>
      </section>

      <section id="album" className="px-6 py-8 max-w-2xl w-full mx-auto scroll-mt-16">
        <p className="text-xs tracking-[0.2em] text-wine-500 uppercase mb-3">
          khoảnh khắc
        </p>
        <div className="grid grid-cols-4 gap-2">
          {slots.slice(0, 4).map((item) => {
            if (!item.url) {
              return (
                <div
                  key={item.id}
                  className="aspect-square bg-wine-100 border border-wine-300 rounded-md flex items-center justify-center text-wine-400"
                >
                  ảnh
                </div>
              );
            }
            if (item.type === "video") {
              return (
                <video
                  key={item.id}
                  src={item.url}
                  controls
                  playsInline
                  className="aspect-square object-cover rounded-md border border-wine-300 bg-black"
                />
              );
            }
            return (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={item.id}
                src={item.url}
                alt=""
                className="aspect-square object-cover rounded-md border border-wine-300"
              />
            );
          })}
        </div>
      </section>

      <section id="letter" className="px-6 py-10 max-w-2xl w-full mx-auto scroll-mt-16">
        <Reveal>
          <LetterEnvelope
            title={letterTitle}
            body={letterBody}
            open={letterOpen}
            onOpen={handleOpenLetter}
            envelopeColor={theme.primary}
            sealColor={shadeHex(theme.accent, -0.25)}
            inkColor={theme.primary}
          />
        </Reveal>
      </section>

      <section id="music" className="px-6 py-4 max-w-2xl w-full mx-auto scroll-mt-16">
        {trackId && (
          <div
            ref={spotifyRef}
            className="rounded-lg overflow-hidden"
            style={{ display: letterOpen ? "block" : "none" }}
          />
        )}

        {!letterOpen &&
          (trackId ? (
            <div
              className="rounded-lg px-4 py-3 flex items-center gap-3"
              style={{ backgroundColor: theme.primary }}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 text-white text-sm"
                style={{ backgroundColor: primaryDark }}
              >
                ♪
              </div>
              <div className="flex-1">
                <div className="text-xs text-white">{songTitle}</div>
                <div className="text-[10px]" style={{ color: theme.accent }}>
                  {songArtist} · mở thư để nghe cùng lúc
                </div>
              </div>
            </div>
          ) : (
            <div
              className="rounded-lg px-4 py-3 flex items-center gap-3"
              style={{ backgroundColor: theme.primary }}
            >
              <div className="flex-1">
                <div className="text-xs text-white">{songTitle || "chưa có bài hát"}</div>
                <div className="text-[10px]" style={{ color: theme.accent }}>
                  {songArtist}
                </div>
              </div>
            </div>
          ))}
      </section>

      <section id="flowers" className="px-6 py-4 max-w-2xl w-full mx-auto scroll-mt-16">
        <p className="text-xs tracking-[0.2em] text-wine-500 uppercase mb-3">
          bó hoa dành tặng
        </p>
        <div className="max-w-xs mx-auto">
          <FlowerVase
            flowers={bouquet}
            primaryColor={theme.primary}
            accentColor={theme.accent}
            note={bouquetNote}
            noteColor={bouquetNoteColor}
          />
        </div>
      </section>

      <section
        id="timeline"
        className="px-6 py-8 max-w-2xl w-full mx-auto scroll-mt-16"
      >
        <p className="text-xs tracking-[0.2em] text-wine-500 uppercase mb-5">
          timeline
        </p>
        {sortedMilestones.length === 0 ? (
          <p className="text-sm text-wine-400 italic">
            chưa có mốc kỷ niệm nào được thêm.
          </p>
        ) : (
          <div className="relative pl-6">
            <div
              className="absolute left-[5px] top-1 bottom-1 w-px"
              style={{ backgroundColor: theme.primary }}
            />
            <div className="space-y-6">
              {sortedMilestones.map((m) => (
                <div key={m.id} className="relative">
                  <div
                    className="absolute -left-6 top-1 w-3 h-3 rounded-full border-2 border-cream"
                    style={{ backgroundColor: theme.primary }}
                  />
                  <p className="text-[11px] text-wine-500 mb-0.5">
                    {new Date(m.date).toLocaleDateString("vi-VN")}
                  </p>
                  <p className="text-sm font-medium text-wine-800">{m.title}</p>
                  {m.description && (
                    <p className="text-xs text-wine-500 mt-1">{m.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="pb-10" />

      {slug && (
        <Link
          href={`/site/${slug}/manage`}
          className="fixed bottom-5 right-5 z-20 flex items-center gap-2 text-white text-xs px-4 py-2.5 rounded-full hover:opacity-90 transition-opacity"
          style={{ backgroundColor: theme.primary }}
        >
          ✎ chỉnh sửa
        </Link>
      )}
    </main>
  );
}
