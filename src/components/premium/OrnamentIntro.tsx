"use client";
/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { Art, Dust, GoldButton, IntroOverlay, useIntro } from "@/components/premium/parts";

type OrnamentIntroProps = {
  rememberKey?: string;
  /** Called from the tap that opens the gift: a user gesture, so audio is allowed to start. */
  onGift?: () => void;
  /** Painting of the ornament. Per-customer designs (engraved letters) replace the default. */
  image?: string;
  to: string;
  from: string;
};

/** Christmas opening: an engraved red ornament; tap it and a velvet gift box appears. */
export function OrnamentIntro({
  rememberKey,
  onGift,
  image = "/premium/ornament.webp",
  to,
  from,
}: OrnamentIntroProps) {
  const { visible, leaving, close } = useIntro(rememberKey);
  const [stage, setStage] = useState<"ornament" | "gift">("ornament");

  return (
    <IntroOverlay visible={visible} leaving={leaving}>
      {stage === "ornament" ? (
        <Art src={image} ratio={941 / 1672} alt="Quả châu đỏ khắc chữ cái đầu tên người nhận" background="#0B241D">
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[34%]"
            style={{ background: "linear-gradient(180deg, rgba(5,15,12,0), rgba(5,15,12,0.88))" }}
          />
          <Dust count={14} />
          <div
            className="absolute inset-x-0 text-center text-[#F4EEDF]"
            style={{ top: "68%", padding: "0 8cqw" }}
          >
            <p className="font-cormorant text-[9.5cqw] font-light italic leading-none">Giáng sinh này,</p>
            <p className="mt-[2cqw] font-cormorant text-[5cqw] text-[#F4EEDF]/85">
              có một món quà dành cho {to}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStage("gift")}
            className="absolute left-[20%] right-[20%] min-h-[54px] rounded-full border border-[#E9CF8E] bg-[#E9CF8E]/10 text-[12px] font-normal uppercase tracking-[0.28em] text-[#E9CF8E] backdrop-blur transition-colors hover:bg-[#E9CF8E]/20"
            style={{ bottom: "7%" }}
          >
            chạm để mở
          </button>
        </Art>
      ) : (
        <div
          className="relative flex h-dvh w-full flex-col items-center justify-center gap-5 overflow-hidden px-8 text-center"
          style={{ background: "radial-gradient(ellipse 120% 70% at 50% 40%, #1B4A3D 0%, #0B241D 55%, #050F0C 100%)" }}
        >
          <Dust count={22} />
          <img
            src="/premium/gift.webp"
            alt="Hộp quà nhung xanh thắt nơ vàng"
            draggable={false}
            className="relative w-[min(70vw,320px)]"
            style={{ animation: "premium-bob 4.5s ease-in-out infinite" }}
          />
          <div className="relative">
            <p className="text-[11px] uppercase tracking-[0.42em] text-[#E9CF8E]">gửi {to}</p>
            <p className="mt-3 font-cormorant text-4xl font-light italic text-[#F4EEDF]">
              {from ? `Từ ${from}, với tất cả yêu thương` : "Với tất cả yêu thương"}
            </p>
          </div>
          <GoldButton
            className="relative"
            onClick={() => {
              onGift?.();
              close();
            }}
          >
            mở quà
          </GoldButton>
        </div>
      )}
      <button
        type="button"
        onClick={close}
        className="absolute right-3 top-3 min-h-[44px] px-3 text-[13px] text-white/70 hover:text-white"
      >
        bỏ qua
      </button>
    </IntroOverlay>
  );
}
