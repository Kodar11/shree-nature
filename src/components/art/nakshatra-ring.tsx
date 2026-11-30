import { cn } from "@/lib/utils";

/**
 * The 27 Nakshatras as a ring of points, with one highlighted — a quiet way
 * to show "where this Nakshatra sits in the sequence". Pure SVG, no hooks,
 * so it works in both server and client components.
 */
export function NakshatraRing({
  number,
  label,
  className,
  tone = "dark",
}: {
  /** 1-based (1 = Ashwini) */
  number: number;
  /** Centre text, e.g. the number in local digits. */
  label?: string;
  className?: string;
  tone?: "dark" | "light";
}) {
  const dark = tone === "dark";
  const points = Array.from({ length: 27 }, (_, i) => {
    const a = ((-90 + (i * 360) / 27) * Math.PI) / 180;
    return { x: 60 + 46 * Math.cos(a), y: 60 + 46 * Math.sin(a), n: i + 1 };
  });
  const current = points[number - 1];
  // Arc from the first Nakshatra to this one, drawn once.
  const sweep = ((number - 1) / 27) * 2 * Math.PI * 46;

  return (
    <svg viewBox="0 0 120 120" className={cn("overflow-visible", className)} aria-hidden>
      <circle cx="60" cy="60" r="46" fill="none" stroke={dark ? "rgb(245 242 232 / 0.12)" : "rgb(23 61 45 / 0.12)"} strokeWidth="1" />
      {number > 1 ? (
        <circle
          cx="60"
          cy="60"
          r="46"
          fill="none"
          stroke="#b9a16b"
          strokeOpacity="0.55"
          strokeWidth="1.2"
          strokeLinecap="round"
          transform="rotate(-90 60 60)"
          className="anim-draw"
          style={{ "--len": sweep, strokeDasharray: `${sweep} 999` } as React.CSSProperties}
        />
      ) : null}
      {points.map((p) => (
        <circle
          key={p.n}
          cx={p.x}
          cy={p.y}
          r={p.n === number ? 0 : 1.6}
          fill={p.n < number ? "#b9a16b" : dark ? "rgb(245 242 232 / 0.45)" : "rgb(23 61 45 / 0.3)"}
        />
      ))}
      <circle cx={current.x} cy={current.y} r="7" fill="#b9a16b" opacity="0.25" className="anim-glow" />
      <circle cx={current.x} cy={current.y} r="3.6" fill="#b9a16b" className="anim-pop" style={{ "--d": "0.6s" } as React.CSSProperties} />
      {label ? (
        <text
          x="60"
          y="60"
          textAnchor="middle"
          dominantBaseline="central"
          className="font-serif"
          fontSize="26"
          fill={dark ? "#f5f2e8" : "#173d2d"}
        >
          {label}
        </text>
      ) : null}
    </svg>
  );
}
