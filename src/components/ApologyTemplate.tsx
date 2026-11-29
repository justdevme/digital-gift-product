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
  GoldButton,
  PremiumTimeline,
  SectionHead,
  SongPanel,
  splitNames,
} from "@/components/premium/parts";

const DEFAULT_NOTES = ["Anh xin lỗi vì hôm qua.", "Đáng lẽ anh phải nghe em nói hết.", "Một ngày không có tin nhắn của em, dài lắm."];
const DEFAULT_PROMISES = ["Không cáu khi đói nữa", "Trả lời tin nhắn thật sớm", "Cuối tuần đưa em đi ăn", "Nghe hết rồi mới nói"];

/**
 * The letter body is read as: plain paragraphs become the notes, lines that start with "-" become
 * the promises with a tick box. So the operator only has to type one text.
 */
function readBody(body: string) {
  const lines = body.split(/\n+/).map((l) => l.trim()).filter(Boolean);
  const promises = lines.filter((l) => /^[-•*]\s*/.test(l)).map((l) => l.replace(/^[-•*]\s*/, ""));
  const notes = lines.filter((l) => !/^[-•*]\s*/.test(l));
  return {
    notes: (notes.length ? notes : DEFAULT_NOTES).slice(0, 6),
    promises: (promises.length ? promises : DEFAULT_PROMISES).slice(0, 5),
  };
}

type Stage = "notes" | "promises" | "done";

/** Making up: notes on frosted glass, a list of promises, then a voucher once forgiven. */
export function ApologyTemplate({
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
  const plum = theme.primary;
  const gold = theme.accent;
  const [to, from] = splitNames(coupleNames);
  const { notes, promises } = readBody(letterBody);
  const [stage, setStage] = useState<Stage>("notes");
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState(false);
  const [ticked, setTicked] = useState<boolean[]>([]);

  const trackId = extractSpotifyTrackId(songUrl);
  const { containerRef: spotifyRef, play: playSong } = useSpotifyController(trackId);

  function nextNote() {
    if (!opened) {
      setOpened(true);
      playSong();
    }
    if (index + 1 < notes.length) setIndex(index + 1);
    else setStage("promises");
  }

  const heading =
    stage === "done" ? "Mình làm lành nhé" : stage === "promises" ? "Anh hứa" : letterTitle || "Có lời muốn nói";

  return (
    <main className="relative flex min-h-screen flex-col text-[#3E2330]" style={{ backgroundColor: shadeHex(plum, -0.05) }}>
      {topBar}

      <section className="relative">
        <Art src={introImage ?? "/premium/glass.webp"} ratio={941 / 1672} alt="Những thẻ kính mờ và khối cầu pastel" background="#D7BFCA">
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-[24%]"
            style={{ background: "linear-gradient(180deg, rgba(238,222,230,0.94) 0%, rgba(238,222,230,0.8) 60%, rgba(238,222,230,0) 100%)" }}
          />
          <div className="absolute inset-x-0 text-center" style={{ top: "6%", padding: "0 8cqw" }}>
            <p className="text-[2.8cqw] uppercase tracking-[0.42em] text-[#9A5670]">
              {stage === "done" ? "cảm ơn em" : `gửi ${to}`}
            </p>
            <p className="mt-[2cqw] font-cormorant text-[9cqw] font-light italic leading-[1.05] text-[#2E1823]">{heading}</p>
          </div>

          {/* the big frosted card in the painting holds the content */}
          <div
            className="absolute flex flex-col justify-center text-center"
            style={{ left: "21%", right: "21%", top: "34%", height: "36%" }}
          >
            {stage === "notes" && (
              <button
                type="button"
                onClick={nextNote}
                aria-label="Chạm để đọc tiếp"
                className="flex h-full w-full flex-col items-center justify-center gap-[3cqw] text-center"
              >
                <span className="text-[2.6cqw] uppercase tracking-[0.32em] text-[#9A5670]">
                  {index + 1} / {notes.length}
                </span>
                <span
                  key={index}
                  className="font-cormorant text-[6.4cqw] leading-[1.25] text-[#2E1823]"
                  style={{ animation: "line-in 0.7s both" }}
                >
                  {notes[index]}
                </span>
                <span className="text-[2.6cqw] text-[#9A5670]">chạm để đọc tiếp →</span>
              </button>
            )}

            {stage === "promises" && (
              <ul className="space-y-[1.2cqw] text-left">
                {promises.map((p, i) => (
                  <li key={i}>
                    <label className="flex min-h-[44px] cursor-pointer items-center gap-[2.6cqw] font-cormorant text-[5.2cqw] leading-tight text-[#2E1823]">
                      <input
                        type="checkbox"
                        checked={!!ticked[i]}
                        onChange={() =>
                          setTicked((t) => {
                            const next = [...t];
                            next[i] = !next[i];
                            return next;
                          })
                        }
                        className="h-[4.6cqw] min-h-[20px] w-[4.6cqw] min-w-[20px] accent-[#9A5670]"
                      />
                      {p}
                    </label>
                  </li>
                ))}
              </ul>
            )}

            {stage === "done" && (
              <div className="flex flex-col items-center gap-[2cqw] text-center" style={{ animation: "line-in 0.8s both" }}>
                <span className="text-[2.6cqw] uppercase tracking-[0.42em]" style={{ color: "#9A7A3C" }}>phiếu hẹn</span>
                <span className="font-cormorant text-[7.4cqw] leading-[1.1] text-[#2E1823]">Một buổi tối, em chọn nơi</span>
                <span className="h-px w-[14cqw]" style={{ backgroundColor: "#C9A25A" }} />
                <span className="text-[3cqw] leading-snug text-[#6E4A5A]">
                  {from ? `Do ${from} tài trợ. ` : ""}Không hết hạn.
                </span>
              </div>
            )}
          </div>

          <div className="absolute inset-x-0 flex flex-col items-center gap-2" style={{ bottom: "6%" }}>
            {stage === "promises" && (
              <>
                <button
                  type="button"
                  onClick={() => setStage("done")}
                  className="min-h-[54px] w-[62%] rounded-full bg-[#2E1823] text-[12px] uppercase tracking-[0.22em] text-[#F8EDF1]"
                >
                  tha thứ cho anh
                </button>
                <button
                  type="button"
                  onClick={() => setStage("done")}
                  className="min-h-[48px] w-[62%] rounded-full border border-[#2E1823]/25 bg-white/30 text-[13px] text-[#2E1823]"
                >
                  cần thêm một ly trà sữa
                </button>
              </>
            )}
            {stage === "done" && (
              <GoldButton onClick={() => document.getElementById("more")?.scrollIntoView({ behavior: "smooth" })}>
                xem tiếp
              </GoldButton>
            )}
          </div>
        </Art>
      </section>

      {/* AFTER FORGIVENESS. Always mounted (just hidden) so the Spotify player keeps one stable container. */}
      <div id="more" className={`text-white ${stage === "done" ? "" : "hidden"}`}>
        <section className="overflow-hidden px-6 py-20">
          <Reveal>
            <PhotoBook
              photos={photos}
              title="những ngày bên nhau"
              coupleNames={coupleNames}
              caption="Có giận, có thương, và vẫn là mình."
              burgundy={shadeHex(plum, 0.03)}
              gold={gold}
            />
          </Reveal>
        </section>
        <section className="px-6 py-20">
          <Reveal>
            <SectionHead eyebrow="hành trình" title="Những ngày đáng nhớ" accent={gold} />
          </Reveal>
          <PremiumTimeline milestones={milestones} accent={gold} />
        </section>
        <section className="px-6 pb-20 pt-6">
          <Reveal>
            <SectionHead eyebrow="giai điệu" title="Bài hát của mình" accent={gold} />
          </Reveal>
          <Reveal delay={100}>
            <SongPanel trackId={trackId} containerRef={spotifyRef} opened={opened} title={songTitle} artist={songArtist} accent={gold} hint="đã bật từ lúc bạn chạm đầu tiên" />
          </Reveal>
        </section>
        <footer className="px-6 py-14 text-center">
          <p className="font-cormorant text-4xl font-light italic" style={{ color: gold }}>
            Mình vẫn ở đây
          </p>
          <p className="mt-2 text-sm text-white/70">{coupleNames}</p>
        </footer>
      </div>

      {slug && (
        <Link
          href={`/site/${slug}/manage`}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full px-4 py-2.5 text-xs text-white shadow-lg transition-opacity hover:opacity-90"
          style={{ backgroundColor: plum }}
        >
          ✎ chỉnh sửa
        </Link>
      )}
    </main>
  );
}
