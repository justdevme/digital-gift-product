"use client";

import { shadeHex } from "@/lib/color";

type LetterEnvelopeProps = {
  title: string;
  body: string;
  open: boolean;
  onOpen: () => void;
  envelopeColor: string;
  sealColor: string;
  /** Text color used for the letter title and the handwritten address. */
  inkColor: string;
  addressee?: string;
  sealMark?: string;
};

export function LetterEnvelope({
  title,
  body,
  open,
  onOpen,
  envelopeColor,
  sealColor,
  inkColor,
  addressee = "gửi người thương",
  sealMark = "♥",
}: LetterEnvelopeProps) {
  const back = shadeHex(envelopeColor, -0.1);
  const flap = shadeHex(envelopeColor, 0.05);

  return (
    <div className="relative mx-auto w-full max-w-md" style={{ perspective: "1200px" }}>
      {/* The opened flap swings above the envelope (≈35% of its width). Percentage
          padding resolves against the parent's width, so this spacer must be a child. */}
      <div
        aria-hidden
        className="transition-[padding] duration-700 ease-out"
        style={{ paddingTop: open ? "35%" : "0%" }}
      />
      <button
        type="button"
        onClick={onOpen}
        disabled={open}
        aria-label={open ? "lá thư đã mở" : "mở thư"}
        className={`relative block w-full aspect-[16/10] rounded-md border-0 p-0 shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 ${
          open ? "cursor-default" : "float-soft cursor-pointer"
        }`}
        style={{ backgroundColor: back, outlineColor: sealColor }}
      >
        <div
          className="absolute inset-0 rounded-md"
          style={{
            backgroundColor: envelopeColor,
            clipPath: "polygon(0 0, 50% 54%, 100% 0, 100% 100%, 0 100%)",
          }}
        />

        <div
          className="absolute inset-x-0 top-0 h-[56%] origin-top transition-transform duration-700 ease-in-out"
          style={{
            backgroundColor: flap,
            clipPath: "polygon(0 0, 100% 0, 50% 100%)",
            transform: open ? "rotateX(180deg)" : "rotateX(0deg)",
            zIndex: open ? 0 : 2,
          }}
        />

        <div
          className="absolute left-1/2 top-[56%] z-[3] flex h-12 w-12 items-center justify-center rounded-full text-lg text-white shadow-md"
          style={{
            backgroundColor: sealColor,
            transform: "translate(-50%, -50%)",
            animation: open ? "seal-pop 0.5s ease-in forwards" : undefined,
          }}
        >
          {sealMark}
        </div>

        <span
          className="absolute bottom-3 right-4 z-[3] font-handwriting text-lg text-white/85"
        >
          {addressee}
        </span>
      </button>

      {!open && (
        <p className="mt-4 text-center text-xs tracking-[0.2em] text-stone-500 uppercase">
          chạm vào phong thư để mở
        </p>
      )}

      {open && (
        <article
          className="rise-in relative -mt-12 mx-3 rounded-md bg-white px-6 py-7 shadow-xl sm:mx-6 sm:px-8"
          style={{ animationDelay: "0.35s" }}
        >
          <h3 className="font-voice mb-4 text-lg" style={{ color: inkColor }}>
            {title}
          </h3>
          <p className="font-voice whitespace-pre-line text-[15px] leading-relaxed text-stone-700">
            {body}
          </p>
        </article>
      )}
    </div>
  );
}
