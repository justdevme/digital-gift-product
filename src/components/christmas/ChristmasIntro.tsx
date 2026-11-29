"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { OrnamentIcon } from "@/components/christmas/OrnamentIcon";
import { Snowfall } from "@/components/christmas/Snowfall";

type Stage = "sky" | "dropping" | "landed" | "opening" | "leaving" | "done";

type ChristmasIntroProps = {
  /** When set, the intro plays once per browser tab session (so returning from the editor doesn't replay it). */
  rememberKey?: string;
  /** Called from the tap that opens the box: a user gesture, so audio is allowed to start. */
  onGift?: () => void;
  gold?: string;
};

const FLY_MS = 8200;
const DROP_MS = 3000;
const OPEN_MS = 2800;
const LEAVE_MS = 900;

const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2;
  const dist = 120 + (i % 4) * 46;
  return {
    sx: `${Math.round(Math.cos(angle) * dist)}px`,
    sy: `${Math.round(Math.sin(angle) * dist - 40)}px`,
    delay: (i % 5) * 0.06,
    size: 10 + (i % 3) * 6,
  };
});

const GARLAND = [
  { kind: "ball", left: 12, drop: 36 },
  { kind: "star", left: 31, drop: 62 },
  { kind: "bell", left: 50, drop: 72 },
  { kind: "candy", left: 69, drop: 62 },
  { kind: "gift", left: 88, drop: 36 },
] as const;

export function ChristmasIntro({ rememberKey, onGift, gold = "#E0B450" }: ChristmasIntroProps) {
  const [stage, setStage] = useState<Stage>("sky");
  const [dropped, setDropped] = useState(false);
  const santaRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  const finish = useCallback(() => {
    if (rememberKey) {
      try {
        sessionStorage.setItem(rememberKey, "1");
      } catch {
        /* private mode: just replay next time */
      }
    }
    setStage("done");
    window.scrollTo(0, 0);
  }, [rememberKey]);

  // Skip the whole intro if this tab already saw it (server snapshot: not seen, so SSR shows the intro).
  const seen = useSyncExternalStore(
    () => () => {},
    () => {
      if (!rememberKey) return false;
      try {
        return sessionStorage.getItem(rememberKey) === "1";
      } catch {
        return false;
      }
    },
    () => false
  );
  const finished = stage === "done" || seen;

  // Freeze page scroll while the overlay is up.
  useEffect(() => {
    if (finished) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [finished]);

  // Santa flies across; the gift is released when the sleigh passes the middle of the screen.
  useEffect(() => {
    if (stage !== "sky") return;
    const el = santaRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = window.setTimeout(() => {
        setDropped(true);
        setStage("landed");
      }, 0);
      return () => window.clearTimeout(t);
    }

    let raf = 0;
    let anim: Animation | undefined;
    const start = window.setTimeout(() => {
      const w = el.offsetWidth;
      anim = el.animate(
        [
          { transform: `translate3d(${-w - 20}px, 0, 0)` },
          { transform: `translate3d(${window.innerWidth + 20}px, 0, 0)` },
        ],
        { duration: FLY_MS, easing: "linear", fill: "forwards" }
      );
      const tick = () => {
        const r = el.getBoundingClientRect();
        if (r.left + r.width * 0.4 >= window.innerWidth / 2) {
          setDropped(true);
          setStage("dropping");
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, 700);

    return () => {
      window.clearTimeout(start);
      cancelAnimationFrame(raf);
      // let a running animation finish: Santa keeps flying off-screen after the drop
      void anim;
    };
  }, [stage]);

  useEffect(() => {
    if (stage !== "dropping") return;
    later(() => setStage("landed"), DROP_MS);
  }, [stage, later]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  function openGift() {
    if (stage !== "landed") return;
    setStage("opening");
    onGift?.();
    later(() => setStage("leaving"), OPEN_MS);
    later(finish, OPEN_MS + LEAVE_MS);
  }

  function skip() {
    if (stage === "leaving" || stage === "done") return;
    setStage("leaving");
    later(finish, LEAVE_MS);
  }

  if (finished) return null;

  const opened = stage === "opening" || stage === "leaving";

  return (
    <div
      className="fixed inset-0 z-[100] overflow-hidden"
      style={{
        height: "100svh",
        opacity: stage === "leaving" ? 0 : 1,
        transition: `opacity ${LEAVE_MS}ms ease`,
        background: "linear-gradient(180deg, #0B4352 0%, #0D4A58 52%, #E9E2D3 62%, #F3ECDD 100%)",
      }}
    >
      {/* night landscape painted by the artist: moon, firs, snowy field */}
      {/* wide screens only: night sky behind the painting's faded top edge */}
      <div
        aria-hidden
        className="intro-wide absolute inset-0"
        style={{ background: "linear-gradient(180deg, #03222E 0%, #07404F 38%, #0E5A66 62%)" }}
      >
        {Array.from({ length: 70 }, (_, i) => (
          <span
            key={i}
            className="twinkle absolute rounded-full bg-white"
            style={{
              left: `${(i * 37 + 9) % 100}%`,
              top: `${(i * 23 + 5) % 60}%`,
              width: 1 + (i % 3),
              height: 1 + (i % 3),
              animationDelay: `${(i % 9) * 0.35}s`,
              opacity: 0.7,
            }}
          />
        ))}
        <span
          className="absolute rounded-full"
          style={{
            right: "11%",
            top: "6%",
            width: "min(17vw, 250px)",
            aspectRatio: "1",
            background: "radial-gradient(circle at 36% 30%, #FFF9D6 0%, #F6E7A0 45%, #E2C878 100%)",
            boxShadow: "0 0 60px 20px rgba(255,240,170,.35), 0 0 180px 70px rgba(255,240,170,.15)",
          }}
        />
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/christmas-intro/bg.webp" alt="" aria-hidden className="intro-bg" draggable={false} />

      <Snowfall count={30} />

      {/* gold greeting + garland, shown once the box is open */}
      {opened && (
        <div className="absolute inset-x-0 top-[22%] z-20 text-center">
          <p
            className="font-cormorant text-[clamp(22px,5.4vw,40px)] font-semibold uppercase tracking-[0.12em]"
            style={{ color: gold, textShadow: "0 2px 14px rgba(0,0,0,.6), 0 0 3px rgba(0,0,0,.4)", animation: "garland-drop .8s ease both" }}
          >
            Chào mừng Giáng sinh
          </p>
          <div className="relative mx-auto mt-3 h-24 w-[min(92vw,560px)]">
            <svg viewBox="0 0 560 90" className="absolute inset-0 h-full w-full" aria-hidden>
              <path d="M6 14 C 160 70, 400 70, 554 14" stroke="#F0CF7A" strokeWidth="1.6" fill="none" />
            </svg>
            {GARLAND.map((g, i) => (
              <span
                key={g.kind}
                className="absolute"
                style={{
                  left: `${g.left}%`,
                  top: `${g.drop * 0.62}px`,
                  transform: "translateX(-50%)",
                  animation: `garland-drop .7s ease ${0.25 + i * 0.12}s both`,
                }}
              >
                <span
                  className="block"
                  style={{ animation: `ornament-swing 3.2s ease-in-out ${i * 0.3}s infinite`, transformOrigin: "50% 0" }}
                >
                  <OrnamentIcon kind={g.kind} gold={gold} size={44} />
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* the gift: falls on a parachute, then waits to be opened */}
      <div
        className="absolute left-1/2 z-10"
        style={{
          bottom: "11%",
          width: "min(46vw, 270px)",
          transform: `translate(-50%, ${dropped ? "0" : "-70vh"})`,
          opacity: dropped ? 1 : 0,
          transition: dropped ? `transform ${DROP_MS}ms cubic-bezier(.35,.1,.3,1)` : "none",
        }}
      >
        <div
          aria-hidden
          className="absolute left-1/2"
          style={{
            bottom: "84%",
            width: "150%",
            transform: "translateX(-50%)",
            transformOrigin: "50% 100%",
            opacity: stage === "dropping" || stage === "sky" ? 1 : 0,
            transition: "opacity .7s ease",
          }}
        >
          <div style={{ animation: "parachute-sway 2.4s ease-in-out infinite", transformOrigin: "50% 100%" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/christmas-intro/parachute.webp" alt="" draggable={false} className="block w-full" />
          </div>
        </div>

        <button
          type="button"
          onClick={openGift}
          disabled={stage !== "landed"}
          aria-label="chạm để mở hộp quà"
          className="relative block aspect-square w-full cursor-pointer border-0 bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-white/70 disabled:cursor-default"
        >
          {opened && (
            <>
              <span
                aria-hidden
                className="pointer-events-none absolute left-1/2 top-[42%] block rounded-full"
                style={{
                  width: "170%",
                  aspectRatio: "1",
                  background: "radial-gradient(circle, rgba(255,236,160,.95) 0%, rgba(255,214,110,.55) 38%, transparent 70%)",
                  animation: "glow-burst 1.9s ease-out both",
                }}
              />
              {SPARKS.map((sp, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="pointer-events-none absolute left-1/2 top-[44%] block"
                  style={
                    {
                      width: sp.size,
                      height: sp.size,
                      marginLeft: -sp.size / 2,
                      background: gold,
                      clipPath: "polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%)",
                      animation: `spark-out 1.8s ease-out ${sp.delay + 0.15}s both`,
                      "--sx": sp.sx,
                      "--sy": sp.sy,
                    } as CSSProperties
                  }
                />
              ))}
            </>
          )}
          {/* closed and open art share one canvas, so they cross-fade in place */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/christmas-intro/gift-closed.webp"
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full"
            style={{
              opacity: opened ? 0 : 1,
              transform: opened ? "scale(1.05)" : "scale(1)",
              transition: "opacity .5s ease, transform .5s ease",
              filter: "drop-shadow(0 14px 16px rgba(60,20,10,.35))",
            }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/christmas-intro/gift-open.webp"
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full"
            style={{
              opacity: opened ? 1 : 0,
              transform: opened ? "scale(1)" : "scale(.96)",
              transition: "opacity .6s ease .1s, transform .8s cubic-bezier(.2,.8,.2,1) .1s",
              filter: "drop-shadow(0 14px 16px rgba(60,20,10,.35))",
            }}
          />
        </button>
      </div>

      {/* Santa and sleigh */}
      <div
        ref={santaRef}
        aria-hidden
        className="absolute left-0 z-30"
        style={{ top: "9%", width: "min(92vw, 640px)", transform: "translate3d(-130vw, 0, 0)" }}
      >
        <div style={{ animation: "santa-bob 2.2s ease-in-out infinite" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/christmas-intro/santa.webp"
            alt=""
            draggable={false}
            className="block w-full"
            style={{ filter: "drop-shadow(0 10px 14px rgba(0,0,0,.3))" }}
          />
        </div>
      </div>

      {/* prompts */}
      {stage === "landed" && (
        <p
          className="absolute inset-x-0 bottom-[4.5%] z-20 text-center text-[13px] font-medium uppercase tracking-[0.3em]"
          style={{ color: "#8E1C16", animation: "prompt-pulse 1.8s ease-in-out infinite" }}
        >
          chạm vào hộp quà để mở
        </p>
      )}

      <button
        type="button"
        onClick={skip}
        className="absolute right-4 top-4 z-40 rounded-full border border-white/25 bg-black/20 px-4 py-1.5 text-[11px] uppercase tracking-[0.2em] text-white/80 backdrop-blur transition-colors hover:bg-black/35"
      >
        bỏ qua
      </button>
    </div>
  );
}
