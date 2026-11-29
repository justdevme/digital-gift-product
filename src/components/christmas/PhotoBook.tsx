"use client";

import { useRef, useState, type ReactNode } from "react";
import { OrnamentIcon } from "@/components/christmas/OrnamentIcon";
import type { SitePhoto } from "@/lib/types";

type PhotoBookProps = {
  photos: SitePhoto[];
  /** Bold title on the cover, e.g. "giáng sinh của tụi mình". */
  title: string;
  coupleNames: string;
  caption: string;
  /** Short heading used on the "note" page. */
  noteTitle?: string;
  burgundy?: string;
  gold?: string;
};

type Photo = SitePhoto | null;

type Face =
  | { kind: "cover" }
  | { kind: "strip"; photos: Photo[] }
  | { kind: "full"; photo: Photo }
  | { kind: "duo"; photos: Photo[] }
  | { kind: "polaroid"; photo: Photo }
  | { kind: "note" }
  | { kind: "end" };

const PATTERN = ["strip", "full", "duo", "polaroid", "full", "note", "duo", "polaroid", "full", "duo", "polaroid", "full"] as const;
const NEED: Record<(typeof PATTERN)[number], number> = { strip: 3, full: 1, duo: 2, polaroid: 1, note: 0 };
const MIN_PAGES = 8;
const MAX_PAGES = 36;
const CREAM = "#F1E8DB";

/** Turn the photo list into the faces of the book: cover, inner pages, end page (always an even count). */
function buildFaces(photos: SitePhoto[]): Face[] {
  const real = photos.filter((p) => p.url);
  let cursor = 0;
  const take = (n: number): Photo[] => {
    const out: Photo[] = [];
    for (let i = 0; i < n; i++) out.push(cursor < real.length ? real[cursor++] : null);
    return out;
  };

  const inner: Face[] = [];
  for (let i = 0; inner.length < MAX_PAGES; i++) {
    if (cursor >= real.length && inner.length >= MIN_PAGES) break;
    const kind = PATTERN[i % PATTERN.length];
    const got = take(NEED[kind]);
    if (kind === "strip") inner.push({ kind, photos: got });
    else if (kind === "duo") inner.push({ kind, photos: got });
    else if (kind === "full" || kind === "polaroid") inner.push({ kind, photo: got[0] });
    else inner.push({ kind: "note" });
  }
  if ((inner.length + 2) % 2 === 1) inner.push({ kind: "note" });
  return [{ kind: "cover" }, ...inner, { kind: "end" }];
}

function Media({ photo, gold, className = "" }: { photo: Photo; gold: string; className?: string }) {
  if (!photo || !photo.url) {
    return (
      <div className={`flex items-center justify-center bg-[#E3DACA] ${className}`}>
        <OrnamentIcon kind="ball" gold={gold} size={30} />
      </div>
    );
  }
  if (photo.type === "video") {
    return <video src={photo.url} controls playsInline preload="metadata" className={`bg-black object-cover ${className}`} />;
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={photo.url} alt="" draggable={false} className={`object-cover ${className}`} />;
}

function Page({
  side,
  bg,
  grain,
  children,
}: {
  side: "left" | "right";
  bg: string;
  grain?: boolean;
  children: ReactNode;
}) {
  // spine shading on the inner edge of each page
  const spine =
    side === "right"
      ? "linear-gradient(90deg, rgba(0,0,0,.28) 0%, rgba(0,0,0,.08) 5%, rgba(0,0,0,0) 14%)"
      : "linear-gradient(270deg, rgba(0,0,0,.28) 0%, rgba(0,0,0,.08) 5%, rgba(0,0,0,0) 14%)";
  return (
    <div className={`absolute inset-0 overflow-hidden ${grain ? "paper-grain" : ""}`} style={{ backgroundColor: bg }}>
      {children}
      <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: spine }} />
    </div>
  );
}

function FaceView({
  face,
  side,
  title,
  names,
  caption,
  noteTitle,
  burgundy,
  gold,
}: {
  face: Face;
  side: "left" | "right";
  title: string;
  names: string;
  caption: string;
  noteTitle: string;
  burgundy: string;
  gold: string;
}) {
  switch (face.kind) {
    case "cover":
      return (
        <Page side="right" bg={CREAM} grain>
          <div aria-hidden className="absolute inset-y-0 left-0 w-[7%]" style={{ background: "linear-gradient(90deg, rgba(0,0,0,.16), rgba(0,0,0,0))" }} />
          <div className="absolute left-[13%] right-[8%] top-[17%]">
            <h3
              className="font-sans font-extrabold lowercase leading-[1.04] tracking-tight"
              style={{ color: burgundy, fontSize: "8.4cqw", textWrap: "balance" }}
            >
              {title}
            </h3>
            <p className="font-script mt-[4cqw] leading-none" style={{ color: burgundy, fontSize: "5.2cqw" }}>
              {names}
            </p>
          </div>
          <p className="absolute inset-x-0 bottom-[6%] text-center text-[1.5cqw] uppercase tracking-[0.35em]" style={{ color: `${burgundy}99` }}>
            chạm › để mở
          </p>
        </Page>
      );

    case "strip":
      return (
        <Page side={side} bg={burgundy} grain>
          <div className="absolute left-[11%] top-[8%] flex w-[26%] flex-col gap-[2.2%]">
            {face.photos.map((p, i) => (
              <div key={i} className="bg-[#F6F3EC] p-[6%] shadow-[0_6px_14px_rgba(0,0,0,.35)]" style={{ transform: `rotate(${(i - 1) * 2}deg)` }}>
                <Media photo={p} gold={gold} className="aspect-[4/5] w-full" />
              </div>
            ))}
          </div>
          <p
            className="font-script absolute right-[8%] top-[34%] w-[40%] text-right leading-[1.15] text-white/90"
            style={{ fontSize: "5.2cqw" }}
          >
            mình thật
            <br />
            may mắn
          </p>
        </Page>
      );

    case "full":
      return (
        <Page side={side} bg="#1b1210">
          <Media photo={face.photo} gold={gold} className="absolute inset-0 h-full w-full" />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-[42%]" style={{ background: "linear-gradient(180deg, transparent, rgba(0,0,0,.62))" }} />
          <p
            className="pointer-events-none absolute bottom-[7%] left-[9%] right-[9%] font-sans font-extrabold uppercase leading-[1.08] text-white"
            style={{ fontSize: "3.5cqw", textWrap: "balance" }}
          >
            {caption}
          </p>
        </Page>
      );

    case "duo":
      return (
        <Page side={side} bg={CREAM} grain>
          <p className="absolute left-[12%] top-[7%] font-sans text-[1.8cqw] font-bold uppercase tracking-[0.18em]" style={{ color: burgundy }}>
            những ngày bên nhau
          </p>
          <div className="absolute left-[14%] right-[14%] top-[16%] flex flex-col gap-[3cqw]">
            {face.photos.map((p, i) => (
              <Media key={i} photo={p} gold={gold} className="aspect-[3/2] w-full shadow-[0_6px_14px_rgba(0,0,0,.25)]" />
            ))}
          </div>
          <p className="font-script absolute bottom-[4%] right-[10%] leading-none" style={{ color: burgundy, fontSize: "3.6cqw" }}>
            với tất cả yêu thương
          </p>
        </Page>
      );

    case "polaroid":
      return (
        <Page side={side} bg={burgundy} grain>
          <div className="absolute left-1/2 top-[14%] w-[68%] -translate-x-1/2 bg-[#F6F3EC] p-[4%] pb-[11%] shadow-[0_14px_30px_rgba(0,0,0,.5)]" style={{ transform: "translateX(-50%) rotate(-2.5deg)" }}>
            <Media photo={face.photo} gold={gold} className="aspect-[4/5] w-full" />
          </div>
          <p className="font-script absolute inset-x-0 bottom-[6%] text-center leading-none text-white/90" style={{ fontSize: "4.4cqw" }}>
            tình yêu của mình
          </p>
        </Page>
      );

    case "note":
      return (
        <Page side={side} bg={CREAM} grain>
          <div className="absolute inset-x-[12%] top-1/2 -translate-y-1/2 text-center">
            <div className="flex justify-center">
              <OrnamentIcon kind="star" gold={gold} size={30} />
            </div>
            <p className="font-cormorant mt-[4cqw] font-semibold uppercase leading-tight tracking-[0.08em]" style={{ color: burgundy, fontSize: "3.8cqw" }}>
              {noteTitle}
            </p>
            <p className="font-hand mx-auto mt-[3cqw] leading-[1.9]" style={{ color: "#241a14", opacity: 0.75, fontSize: "1.9cqw" }}>
              {caption}
            </p>
          </div>
        </Page>
      );

    case "end":
      return (
        <Page side={side} bg={burgundy} grain>
          <div className="absolute inset-x-[10%] top-1/2 -translate-y-1/2 text-center">
            <p className="font-script leading-none" style={{ color: gold, fontSize: "8cqw" }}>
              Merry Christmas
            </p>
            <p className="mt-[3cqw] text-white/85" style={{ fontSize: "2.2cqw" }}>
              {names}
            </p>
            <p className="mt-[3cqw] text-[1.6cqw] uppercase tracking-[0.4em] text-white/50">hết ♥</p>
          </div>
        </Page>
      );
  }
}

export function PhotoBook({
  photos,
  title,
  coupleNames,
  caption,
  noteTitle = "Giáng sinh an lành",
  burgundy = "#5C1814",
  gold = "#E0B450",
}: PhotoBookProps) {
  const faces = buildFaces(photos);
  const leaves = faces.length / 2;
  const [flipped, setFlipped] = useState(0);
  const touchX = useRef<number | null>(null);

  const go = (delta: number) => setFlipped((k) => Math.max(0, Math.min(leaves, k + delta)));
  const shift = flipped === 0 ? "-25%" : flipped === leaves ? "25%" : "0%";

  const faceProps = { title, names: coupleNames, caption, noteTitle, burgundy, gold };

  return (
    <div
      className="mx-auto w-full max-w-[820px]"
      style={{ containerType: "inline-size" }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
      }}
    >
      <div style={{ perspective: "2600px" }}>
        <div
          className="relative w-full motion-reduce:transition-none"
          style={{
            aspectRatio: "100 / 71",
            transformStyle: "preserve-3d",
            transform: `translateX(${shift})`,
            transition: "transform .9s cubic-bezier(.4,.1,.2,1)",
          }}
        >
          {/* back board, visible on the right once every leaf is turned */}
          <div
            aria-hidden
            className="absolute right-0 top-0 h-full w-1/2 shadow-[0_24px_40px_rgba(0,0,0,.45)]"
            style={{ backgroundColor: "#3A0F0C", borderRadius: "0 6px 6px 0" }}
          />

          {faces.slice(0, leaves * 2).map((_, idx) => {
            if (idx % 2 === 1) return null;
            const i = idx / 2;
            const isFlipped = i < flipped;
            return (
              <div
                key={i}
                className="absolute left-1/2 top-0 h-full w-1/2 motion-reduce:transition-none"
                style={{
                  transformOrigin: "left center",
                  transformStyle: "preserve-3d",
                  transform: isFlipped ? "rotateY(-180deg)" : "rotateY(0deg)",
                  transition: "transform .9s cubic-bezier(.4,.1,.2,1), z-index 0s .45s",
                  zIndex: isFlipped ? i + 1 : leaves - i,
                }}
              >
                <div className="absolute inset-0" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", borderRadius: "0 6px 6px 0", overflow: "hidden" }}>
                  <FaceView face={faces[idx]} side="right" {...faceProps} />
                </div>
                <div
                  className="absolute inset-0"
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                    borderRadius: "6px 0 0 6px",
                    overflow: "hidden",
                  }}
                >
                  <FaceView face={faces[idx + 1]} side="left" {...faceProps} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-7 flex items-center justify-center gap-5 text-white">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={flipped === 0}
          aria-label="lật về trang trước"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-lg transition-colors hover:bg-white/10 disabled:opacity-30"
        >
          ‹
        </button>
        <span className="min-w-28 text-center text-[11px] uppercase tracking-[0.25em] text-white/75">
          {flipped === 0 ? "bìa sổ" : flipped === leaves ? "trang cuối" : `trang ${flipped} / ${leaves - 1}`}
        </span>
        <button
          type="button"
          onClick={() => go(1)}
          disabled={flipped === leaves}
          aria-label="lật sang trang sau"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 text-lg transition-colors hover:bg-white/10 disabled:opacity-30"
        >
          ›
        </button>
      </div>
    </div>
  );
}
