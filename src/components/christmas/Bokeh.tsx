import type { CSSProperties } from "react";

type BokehProps = {
  /** "red" = deep velvet red with warm lights (no branches), "pine" = evergreen night. */
  variant?: "pine" | "red";
  /** Replaces the painted pine branches with a customer photo (darkened so text stays readable). */
  photoUrl?: string;
  count?: number;
  className?: string;
};

const COLORS = ["#FFE7A8", "#FFD27A", "#FFFFFF", "#FFC98B", "#FF8F7A"];

// Index-derived, not random: server and client must render identical markup.
function dots(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const size = 6 + ((i * 17) % 26);
    return {
      left: (i * 41 + 7) % 100,
      top: (i * 29 + 11) % 100,
      size,
      color: COLORS[i % COLORS.length],
      delay: -((i * 13) % 50) / 10,
      duration: 3.6 + ((i * 7) % 30) / 10,
      opacity: 0.35 + ((i * 11) % 55) / 100,
      blur: size > 20 ? 3 : size > 12 ? 1.5 : 0,
      dx: ((i * 5) % 14) - 7,
      dy: -4 - ((i * 3) % 10),
    };
  });
}

/** Evergreen branches in SVG: rows of short needles fanning out, dark and a little wild. */
function Boughs() {
  const rows = Array.from({ length: 9 }, (_, r) => r);
  return (
    <svg aria-hidden viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full opacity-60">
      {rows.map((r) => {
        const y = 20 + r * 44;
        const dir = r % 2 === 0 ? 1 : -1;
        return (
          <g key={r} transform={`translate(${r % 2 === 0 ? -18 : 12} ${y}) rotate(${dir * 7})`}>
            <path d="M-20 0 C 120 -14 260 -10 440 6" stroke="#0A1F16" strokeWidth="5" fill="none" strokeLinecap="round" />
            {Array.from({ length: 34 }, (_, n) => {
              const x = n * 12.5;
              const wob = ((n * 7 + r * 3) % 5) - 2;
              return (
                <g key={n}>
                  <path d={`M${x} ${wob} l -7 -18`} stroke="#14392A" strokeWidth="3" strokeLinecap="round" />
                  <path d={`M${x} ${wob} l 7 20`} stroke="#0F2F22" strokeWidth="3" strokeLinecap="round" />
                  <path d={`M${x + 5} ${wob} l 3 -15`} stroke="#1B4A36" strokeWidth="2" strokeLinecap="round" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

export function Bokeh({ photoUrl, variant = "pine", count = 34, className = "" }: BokehProps) {
  const red = variant === "red";
  return (
    <div aria-hidden className={`absolute inset-0 overflow-hidden ${red ? "bg-[#5E100C]" : "bg-[#0B2018]"} ${className}`}>
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <>
          <div
            className="absolute inset-0"
            style={{
              background: red
                ? "radial-gradient(120% 90% at 50% 35%, #A52A21 0%, #7A1812 55%, #4A0B08 100%)"
                : "radial-gradient(120% 90% at 50% 40%, #1F4D3A 0%, #12301F 55%, #08170F 100%)",
            }}
          />
          {!red && <Boughs />}
        </>
      )}
      <div className={`absolute inset-0 ${red ? "bg-black/10" : "bg-black/25"}`} />
      {dots(count).map((d, i) => (
        <span
          key={i}
          className="bokeh-dot"
          style={
            {
              left: `${d.left}%`,
              top: `${d.top}%`,
              width: d.size,
              height: d.size,
              background: `radial-gradient(circle, ${d.color} 0%, ${d.color}66 45%, transparent 72%)`,
              filter: d.blur ? `blur(${d.blur}px)` : undefined,
              animationDuration: `${d.duration}s`,
              animationDelay: `${d.delay}s`,
              "--bokeh-o": d.opacity,
              "--bokeh-dx": `${d.dx}px`,
              "--bokeh-dy": `${d.dy}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
