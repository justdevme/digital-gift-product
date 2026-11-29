"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { shadeHex } from "@/lib/color";
import { extractSpotifyTrackId } from "@/lib/spotify";
import { useSpotifyController } from "@/lib/useSpotifyController";
import { Reveal } from "@/components/Reveal";
import { Bokeh } from "@/components/christmas/Bokeh";
import { OrnamentIntro } from "@/components/premium/OrnamentIntro";
import { splitNames } from "@/components/premium/parts";
import { Snowfall } from "@/components/christmas/Snowfall";
import { ChristmasCountdown } from "@/components/christmas/ChristmasCountdown";
import { OrnamentIcon } from "@/components/christmas/OrnamentIcon";
import { PhotoBook } from "@/components/christmas/PhotoBook";
import { PostcardLetter } from "@/components/christmas/PostcardLetter";
import { VelvetEnvelope } from "@/components/christmas/VelvetEnvelope";
import { WishForm } from "@/components/christmas/WishForm";
import { WishTree } from "@/components/christmas/WishTree";
import { MAX_WISHES, type Milestone, type SitePhoto, type SiteTheme, type Wish } from "@/lib/types";

export type ChristmasTemplateProps = {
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
  wishes: Wish[];
  /** Optional photo behind the opening scene (e.g. the couple's own tree); falls back to painted pine. */
  backgroundImage?: string;
  /** Per-customer ornament painting (engraved with their letter); falls back to the demo ornament. */
  introImage?: string;
  topBar?: ReactNode;
};

const NAV_ITEMS = [
  { id: "letter", label: "thư" },
  { id: "album", label: "album" },
  { id: "music", label: "nhạc" },
  { id: "tree", label: "điều ước" },
  { id: "timeline", label: "kỷ niệm" },
];

/** "YYYY-MM-DD" as local midnight; `new Date(str)` would read it as UTC midnight. */
function parseLocalDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return y && m && d ? new Date(y, m - 1, d) : new Date(value);
}

function daysBetween(from: Date, to: Date) {
  const today = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.max(0, Math.round((today.getTime() - from.getTime()) / 86_400_000));
}

/** Which Christmas together the upcoming (or current) one is, counting from the start date. */
function christmasNumber(start: Date, now: Date) {
  const upcomingYear =
    now.getMonth() === 11 && now.getDate() > 25 ? now.getFullYear() + 1 : now.getFullYear();
  const firstYear =
    start <= new Date(start.getFullYear(), 11, 25) ? start.getFullYear() : start.getFullYear() + 1;
  return upcomingYear - firstYear + 1;
}

function SectionHead({
  eyebrow,
  title,
  tone,
  accent,
}: {
  eyebrow: string;
  title: string;
  tone: "light" | "dark";
  accent: string;
}) {
  return (
    <div className="mb-10 text-center">
      <p className="mb-3 text-[11px] uppercase tracking-[0.35em]" style={{ color: accent }}>
        {eyebrow}
      </p>
      <h2
        className={`font-cormorant text-3xl font-semibold uppercase tracking-[0.04em] sm:text-4xl ${
          tone === "light" ? "text-white" : "text-[#241a14]"
        }`}
      >
        {title}
      </h2>
    </div>
  );
}

export function ChristmasTemplate({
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
  wishes,
  backgroundImage,
  introImage,
  topBar,
}: ChristmasTemplateProps) {
  const [opened, setOpened] = useState(false);
  const [liveWishes, setLiveWishes] = useState<Wish[]>(wishes);
  const red = theme.primary;
  const gold = theme.accent;
  const [to, from] = splitNames(coupleNames);
  const redDeep = shadeHex(red, -0.12);

  const start = parseLocalDate(startDate);
  const now = new Date();
  const daysTogether = daysBetween(start, now);
  const xmasCount = christmasNumber(start, now);

  const trackId = extractSpotifyTrackId(songUrl);
  const { containerRef: spotifyRef, play: playSong } = useSpotifyController(trackId);

  const stills = photos.filter((p) => p.url && p.type !== "video");
  const sortedMilestones = [...milestones].sort((a, b) => a.date.localeCompare(b.date));

  function handleOpen() {
    setOpened(true);
    playSong();
  }

  return (
    <main className="relative flex min-h-screen flex-col bg-[#0B2018] text-white scroll-smooth">
      <OrnamentIntro
        rememberKey={slug ? `dam-say-intro-${slug}` : undefined}
        onGift={() => {
          setOpened(true);
          playSong();
        }}
        image={introImage}
        to={to}
        from={from}
      />
      {topBar}

      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#0B2018]/80 px-5 py-3 backdrop-blur sm:px-8">
        <span className="font-script text-2xl leading-none" style={{ color: gold }}>
          {coupleNames}
        </span>
        <nav className="hidden gap-6 text-xs uppercase tracking-[0.18em] text-white/70 sm:flex">
          {NAV_ITEMS.map((item) => (
            <a key={item.id} href={`#${item.id}`} className="transition-colors hover:text-white">
              {item.label}
            </a>
          ))}
        </nav>
      </header>

      {/* OPENING: velvet envelope on the tree */}
      <section className="relative isolate overflow-hidden px-5 pb-20 pt-10 sm:pt-14">
        <Bokeh photoUrl={backgroundImage} count={40} />
        <Snowfall count={28} className="z-0" />

        <div className="relative z-10 mx-auto max-w-xl text-center">
          <p className="rise-in mb-6 text-[11px] uppercase tracking-[0.35em]" style={{ color: gold }}>
            {xmasCount > 0 ? `mùa giáng sinh thứ ${xmasCount} của tụi mình` : "giáng sinh của tụi mình"}
          </p>

          <div className="rise-in" style={{ animationDelay: "0.15s" }}>
            <VelvetEnvelope
              open={opened}
              onOpen={handleOpen}
              eyebrow="bạn được mời đến"
              title="Merry Christmas"
              names={coupleNames}
              detail="đêm 24 · 12"
              photoUrl={stills[0]?.url}
              gold={gold}
            />
          </div>

          <div className="rise-in mt-8" style={{ animationDelay: "0.35s" }}>
            <p className="mb-3 text-xs text-white/70">còn lại đến đêm Giáng sinh</p>
            <ChristmasCountdown tone="onDark" accent={gold} />
            <p className="mt-6 text-sm text-white/75">
              bên nhau{" "}
              <span className="font-medium text-white">{daysTogether.toLocaleString("vi-VN")}</span> ngày
              · từ {start.toLocaleDateString("vi-VN")}
            </p>
          </div>

          <a
            href="#letter"
            className="float-soft mt-10 inline-flex flex-col items-center gap-1 text-[11px] uppercase tracking-[0.25em] text-white/70 hover:text-white"
          >
            đọc thư
            <span aria-hidden className="text-base">↓</span>
          </a>
        </div>
      </section>

      {/* LETTER: perforated postcard */}
      <section id="letter" className="relative isolate scroll-mt-16 overflow-hidden px-5 py-20">
        <Bokeh variant="red" count={22} />
        <div className="relative z-10">
          <Reveal>
            <PostcardLetter
              coupleNames={coupleNames}
              letterTitle={letterTitle}
              letterBody={letterBody}
              sinceLabel={String(start.getFullYear())}
              stampPhotoUrl={stills[1]?.url ?? stills[0]?.url}
              burgundy={redDeep}
              gold={gold}
            />
          </Reveal>
        </div>
      </section>

      {/* ALBUM: polaroids stacked into a tree */}
      <section
        id="album"
        className="paper-grain relative scroll-mt-16 overflow-hidden px-6 py-20"
        style={{ backgroundColor: shadeHex(red, -0.5) }}
      >
        <Snowfall count={18} />
        <Reveal className="relative">
          <PhotoBook
            photos={photos}
            title="giáng sinh của tụi mình"
            coupleNames={coupleNames}
            caption="Mỗi khoảnh khắc bên nhau đều là một món quà."
            burgundy={redDeep}
            gold={gold}
          />
        </Reveal>
      </section>

      {/* MUSIC */}
      <section id="music" className="relative scroll-mt-16 bg-[#0B2018] px-6 py-20">
        <Reveal>
          <SectionHead eyebrow="giai điệu" title="Bài hát của mùa đông này" tone="light" accent={gold} />
        </Reveal>
        <Reveal delay={100} className="mx-auto max-w-xl">
          {trackId && (
            <div
              ref={spotifyRef}
              className="overflow-hidden rounded-xl"
              style={{ display: opened ? "block" : "none" }}
            />
          )}
          {(!opened || !trackId) && (
            <div
              className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${trackId ? "twinkle" : ""}`}
                style={{ backgroundColor: gold, color: "#2b1d08" }}
                aria-hidden
              >
                ♪
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{songTitle || "chưa có bài hát"}</p>
                <p className="truncate text-xs text-white/65">
                  {songArtist}
                  {trackId ? " · lấy thiệp ra ở trên để nghe cùng lúc" : ""}
                </p>
              </div>
            </div>
          )}
        </Reveal>
      </section>

      {/* WISH TREE: notes pinned into the shape of a tree */}
      <section
        id="tree"
        className="relative isolate scroll-mt-16 overflow-hidden px-6 pb-24 pt-20"
        style={{
          background:
            "radial-gradient(90% 70% at 50% 38%, #1E6A4C 0%, #134A35 50%, #0A2C1F 100%)",
        }}
      >
        {/* reeded-glass texture */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-70"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 2px, rgba(0,0,0,.06) 2px 5px)",
          }}
        />
        <Snowfall count={14} />
        <div className="relative z-10">
          <Reveal className="mb-8 text-center">
            <p className="font-script -mb-4 text-[64px] leading-none sm:-mb-6 sm:text-[88px]" style={{ color: gold }}>
              Merry
            </p>
            <h2
              className="font-cormorant text-[44px] font-semibold uppercase leading-none tracking-[0.02em] sm:text-[72px]"
              style={{ color: gold }}
            >
              Christmas
            </h2>
          </Reveal>

          <Reveal delay={120}>
            <WishTree wishes={liveWishes} ink={red} />
          </Reveal>

          <Reveal delay={200} className="mt-14 text-center">
            <p className="font-cormorant text-3xl font-semibold uppercase leading-tight tracking-[0.08em] sm:text-4xl" style={{ color: gold }}>
              Cây điều ước
              <br />
              của tụi mình
            </p>
            <p className="mt-4 text-xs uppercase tracking-[0.3em] text-white/70">
              {liveWishes.some((w) => w.text.trim())
                ? "chạm vào một tờ giấy để đọc điều ước"
                : "những điều ước đang chờ được ghim lên"}
            </p>
            <div className="mt-8">
              <WishForm
                slug={slug}
                gold={gold}
                full={liveWishes.length >= MAX_WISHES}
                onAdded={(w) => setLiveWishes((prev) => [...prev, w])}
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* TIMELINE */}
      <section id="timeline" className="paper-grain scroll-mt-16 bg-[#EDE9E1] px-6 py-20 text-[#241a14]">
        <Reveal>
          <SectionHead eyebrow="hành trình" title="Những cột mốc của tụi mình" tone="dark" accent={red} />
        </Reveal>
        <div className="mx-auto max-w-xl">
          {sortedMilestones.length === 0 ? (
            <p className="text-center text-sm italic text-[#241a14]/50">chưa có mốc kỷ niệm nào.</p>
          ) : (
            <ol className="relative ml-3 border-l pl-8" style={{ borderColor: `${gold}aa` }}>
              {sortedMilestones.map((m, i) => (
                <li key={m.id} className="relative pb-8 last:pb-0">
                  <Reveal delay={i * 80}>
                    <span className="absolute -left-[46px] top-0" aria-hidden>
                      <OrnamentIcon kind="star" gold={gold} size={26} />
                    </span>
                    <p className="text-[11px] uppercase tracking-[0.2em]" style={{ color: red }}>
                      {parseLocalDate(m.date).toLocaleDateString("vi-VN")}
                    </p>
                    <p className="font-cormorant mt-1 text-xl font-semibold">{m.title}</p>
                    {m.description && (
                      <p className="font-hand mt-1 text-[13px] leading-[1.9] text-[#241a14]/75">{m.description}</p>
                    )}
                    {m.videoUrl && (
                      <video
                        src={m.videoUrl}
                        controls
                        playsInline
                        preload="metadata"
                        className="mt-3 w-full max-w-sm rounded-md bg-black shadow-md"
                      />
                    )}
                  </Reveal>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <footer className="relative isolate overflow-hidden px-6 py-16 text-center">
        <Bokeh variant="red" count={16} />
        <p className="font-script relative z-10 text-5xl" style={{ color: gold }}>
          Merry Christmas
        </p>
        <p className="relative z-10 mt-2 text-sm text-white/80">{coupleNames}</p>
      </footer>

      {slug && (
        <Link
          href={`/site/${slug}/manage`}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-2.5 text-xs text-white shadow-lg transition-opacity hover:opacity-90"
          style={{ backgroundColor: red }}
        >
          ✎ chỉnh sửa
        </Link>
      )}
    </main>
  );
}
