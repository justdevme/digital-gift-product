import type { CSSProperties } from "react";

type SnowfallProps = {
  count?: number;
  className?: string;
};

// Deterministic (index-based) values so server and client render identical
// markup — Math.random() here would cause hydration mismatches.
function buildFlakes(count: number) {
  return Array.from({ length: count }, (_, i) => {
    const duration = 9 + ((i * 13) % 10);
    return {
      left: (i * 37 + 13) % 100,
      size: 2 + ((i * 7) % 5),
      duration,
      delay: -(((i * 29) % (duration * 10)) / 10),
      opacity: 0.45 + ((i * 11) % 50) / 100,
      drift: ((i * 23) % 70) - 30,
    };
  });
}

export function Snowfall({ count = 40, className = "" }: SnowfallProps) {
  const flakes = buildFlakes(count);

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snowflake"
          style={
            {
              left: `${f.left}%`,
              width: f.size,
              height: f.size,
              opacity: f.opacity,
              animationDuration: `${f.duration}s`,
              animationDelay: `${f.delay}s`,
              "--snow-drift": `${f.drift}px`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
