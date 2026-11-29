import { shadeHex } from "@/lib/color";

type ChristmasTreeProps = {
  green?: string;
  gold?: string;
  berry?: string;
  lights?: boolean;
  showGround?: boolean;
  className?: string;
};

function starPoints(cx: number, cy: number, outer: number, inner: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 === 0 ? outer : inner;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`;
  }).join(" ");
}

// Wavy line of "snow drips" hanging under a tier's bottom edge.
function snowEdge(x1: number, x2: number, y: number, bumps: number) {
  const step = (x2 - x1) / bumps;
  let d = `M${x1} ${y}`;
  for (let i = 0; i < bumps; i++) {
    const mid = x1 + step * i + step / 2;
    const end = x1 + step * (i + 1);
    d += ` Q${mid.toFixed(1)} ${y + 2.6} ${end.toFixed(1)} ${y}`;
  }
  return d;
}

const LIGHTS: [number, number][] = [
  [40, 44], [50, 48], [60, 43],
  [31, 66], [43, 71], [56, 72], [68, 67],
  [23, 91], [36, 96], [50, 98], [64, 97], [77, 92],
];

/** Flat Christmas tree drawn in a 100×125 box (the same 4:5 ratio as the decor canvas). */
export function ChristmasTree({
  green = "#1F4D3A",
  gold = "#D4A44C",
  berry = "#B3261E",
  lights = true,
  showGround = true,
  className,
}: ChristmasTreeProps) {
  const lightColors = [gold, berry, "#FFFFFF"];

  return (
    <svg
      viewBox="0 0 100 125"
      className={className}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden
    >
      {showGround && <ellipse cx="50" cy="116" rx="42" ry="6.5" fill="#FFFFFF" />}
      <rect x="45" y="98" width="10" height="16" rx="1.5" fill="#6B4430" />

      <polygon points="50,52 14,102 86,102" fill={shadeHex(green, -0.05)} />
      <polygon points="50,32 22,76 78,76" fill={green} />
      <polygon points="50,14 30,52 70,52" fill={shadeHex(green, 0.06)} />

      <g stroke="#FFFFFF" strokeWidth="2.2" fill="none" strokeLinecap="round" opacity="0.9">
        <path d={snowEdge(30, 70, 52, 6)} />
        <path d={snowEdge(22, 78, 76, 8)} />
        <path d={snowEdge(14, 86, 102, 10)} />
      </g>

      <g stroke={gold} strokeWidth="0.9" fill="none" opacity="0.85">
        <path d="M34 45 Q50 54 66 44" />
        <path d="M27 67 Q50 79 73 66" />
        <path d="M19 92 Q50 106 81 91" />
      </g>

      <polygon points={starPoints(50, 12, 7, 3)} fill={gold} />

      {lights &&
        LIGHTS.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="1.4"
            fill={lightColors[i % lightColors.length]}
            className="twinkle"
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              animationDelay: `${(i % 5) * 0.45}s`,
            }}
          />
        ))}
    </svg>
  );
}
