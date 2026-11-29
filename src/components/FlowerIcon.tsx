import type { FlowerKind } from "@/lib/types";

export type FlowerIconProps = {
  kind: FlowerKind;
  color: string;
  accent: string;
  size?: number;
};

const KNOWN_KINDS: FlowerKind[] = ["rose", "tulip", "peony", "daisy", "leaf"];

export function FlowerIcon({ kind, color, accent, size = 34 }: FlowerIconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 40 40",
    fill: "none" as const,
  };
  const safeKind = KNOWN_KINDS.includes(kind) ? kind : "rose";

  switch (safeKind) {
    case "rose":
      return (
        <svg {...common}>
          <circle
            cx="20"
            cy="17"
            r="6.2"
            stroke={color}
            strokeWidth="1.2"
            opacity="0.55"
          />
          <path
            d="M20 20.3c2.3 0 4.1-1.6 4.1-3.5 0-1.4-1-2.4-2.3-2.4-.9 0-1.6.6-1.8 1.4-.2-1.5-1.3-2.6-2.8-2.6-1.6 0-2.9 1.3-2.9 3 0 2.3 2.2 4.1 4.9 4.1"
            stroke={color}
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M20 23v11" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
          <path
            d="M20 30.5c-1.8-.9-3.2 0-4.1 1.4M20 30.5c1.8-.9 3.2 0 4.1 1.4"
            stroke={accent}
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
      );

    case "tulip":
      return (
        <svg {...common}>
          <path
            d="M14 19c0-4.2 2.6-7.4 6-7.4s6 3.2 6 7.4c0 2.1-1.5 3.7-3.2 4.7 1-2.1.4-4.2-1-5.3-.5 2-1.4 3.1-1.8 3.1s-1.3-1.1-1.8-3.1c-1.4 1.1-2 3.2-1 5.3-1.7-1-3.2-2.6-3.2-4.7z"
            stroke={color}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M20 23.5v10.5" stroke={color} strokeWidth="1.2" strokeLinecap="round" />
          <path
            d="M20 29c-1.8-.6-3.1.3-4 1.7"
            stroke={accent}
            strokeWidth="1"
            strokeLinecap="round"
          />
        </svg>
      );

    case "peony":
      return (
        <svg {...common}>
          {[
            [20, 20],
            [15, 16.5],
            [25, 16.5],
            [13.5, 23],
            [26.5, 23],
            [20, 13],
            [20, 27],
          ].map(([cx, cy], i) => (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={i === 0 ? 3 : 3.6}
              stroke={color}
              strokeWidth="1.1"
            />
          ))}
          <circle cx={20} cy={20} r={1.3} fill={accent} />
        </svg>
      );

    case "daisy":
      return (
        <svg {...common}>
          <g stroke={color} strokeWidth="1.1">
            {Array.from({ length: 8 }, (_, i) => (
              <ellipse
                key={i}
                cx={20}
                cy={11.5}
                rx={2}
                ry={5.5}
                transform={`rotate(${i * 45} 20 20)`}
              />
            ))}
          </g>
          <circle cx={20} cy={20} r={3.2} fill={accent} />
        </svg>
      );

    case "leaf":
      return (
        <svg {...common}>
          <path d="M20 33V9" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
          <path
            d="M20 24.5c4.3-1 7.3-4.3 7.3-9.3-5.4 0-8.7 3.1-9.7 7.4"
            stroke={color}
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 18c-4.3-1-7.3-4.3-7.3-9.3 5.4 0 8.7 3.1 9.7 7.4"
            stroke={color}
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    default:
      return null;
  }
}
