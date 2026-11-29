import type { OrnamentKind } from "@/lib/types";

export type OrnamentIconProps = {
  kind: OrnamentKind;
  gold?: string;
  berry?: string;
  size?: number;
};

export function OrnamentIcon({
  kind,
  gold = "#D4A44C",
  berry = "#B3261E",
  size = 30,
}: OrnamentIconProps) {
  const common = { width: size, height: size, viewBox: "0 0 40 40" };

  switch (kind) {
    case "ball":
      return (
        <svg {...common}>
          <path d="M20 4v6" stroke={gold} strokeWidth="1.2" />
          <rect x="16.5" y="9" width="7" height="4.5" rx="1" fill={gold} />
          <circle cx="20" cy="24" r="10.5" fill={berry} />
          <path d="M10 23.5c6.5 3 13.5 3 20 0" stroke={gold} strokeWidth="1.3" fill="none" />
          <ellipse cx="15.8" cy="19.5" rx="2.4" ry="3.4" fill="#FFFFFF" opacity="0.45" />
        </svg>
      );

    case "star":
      return (
        <svg {...common}>
          <polygon
            points="20,4 24.2,14.6 35.6,15.1 26.7,22.2 29.7,33.2 20,26.9 10.3,33.2 13.3,22.2 4.4,15.1 15.8,14.6"
            fill={gold}
          />
          <circle cx="20" cy="19" r="2.2" fill="#FFFFFF" opacity="0.6" />
        </svg>
      );

    case "gift":
      return (
        <svg {...common}>
          <rect x="8.5" y="17" width="23" height="17" rx="1.5" fill={berry} />
          <rect x="6.5" y="12.5" width="27" height="6" rx="1.5" fill={berry} />
          <rect x="18.4" y="12.5" width="3.2" height="21.5" fill={gold} />
          <ellipse cx="15.6" cy="10.2" rx="4.4" ry="2.6" fill="none" stroke={gold} strokeWidth="2" />
          <ellipse cx="24.4" cy="10.2" rx="4.4" ry="2.6" fill="none" stroke={gold} strokeWidth="2" />
        </svg>
      );

    case "candy":
      return (
        <svg {...common}>
          <path
            d="M24 35V14a6 6 0 0 0-12 0"
            stroke="#FFFFFF"
            strokeWidth="5.2"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M24 35V14a6 6 0 0 0-12 0"
            stroke={berry}
            strokeWidth="5.2"
            fill="none"
            strokeLinecap="round"
            strokeDasharray="3 3.2"
          />
        </svg>
      );

    case "bell":
      return (
        <svg {...common}>
          <path
            d="M20 8c-6.2 0-9.2 5-9.2 11v6l-3.3 4.2h25l-3.3-4.2v-6c0-6-3-11-9.2-11z"
            fill={gold}
          />
          <circle cx="20" cy="31.5" r="2.6" fill={berry} />
          <path d="M16 6.5c1.4 1.6 2.6 2 4 2s2.6-.4 4-2" stroke={berry} strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );

    default:
      return null;
  }
}
