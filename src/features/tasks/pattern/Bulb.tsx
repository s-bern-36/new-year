import { useId } from "react";
import { shade } from "@/shared/lib/utils";

export type BulbShape = "circle" | "star" | "flake" | "drop";
export interface BulbSpec {
  shape: BulbShape;
  color: string;
}

export const COLOR_NAMES: Record<string, string> = {
  "#ff5a6e": "красный",
  "#ffc857": "золотой",
  "#3ddc97": "зелёный",
  "#59c2ff": "синий",
  "#b78cff": "фиолетовый",
};
export const SHAPE_NAMES: Record<BulbShape, string> = {
  circle: "шар",
  star: "звезда",
  flake: "снежинка",
  drop: "капля",
};

const STAR_POINTS =
  "40,32 46.5,49.1 64.7,50 50.5,61.4 55.3,79 40,69 24.7,79 29.5,61.4 15.3,50 33.5,49.1";

export function Bulb({
  spec,
  size = 80,
  glow = false,
}: {
  spec: BulbSpec;
  size?: number;
  glow?: boolean;
}) {
  const id = useId().replace(/:/g, "");
  const c = spec.color;
  return (
    <svg
      width={size}
      height={size * 1.25}
      viewBox="0 0 80 100"
      className={`bulb ${glow ? "glow" : ""}`}
      style={{ ["--glow" as string]: c }}
      aria-hidden
    >
      <defs>
        <radialGradient id={`b${id}`} cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity=".95" />
          <stop offset="30%" stopColor={c} />
          <stop offset="100%" stopColor={shade(c, 0.55)} />
        </radialGradient>
      </defs>
      <rect x="36" y="0" width="8" height="6" rx="2" fill="#6d7ea6" />
      <rect x="33" y="5" width="14" height="11" rx="3" fill="#93a3c8" />
      {spec.shape === "circle" && (
        <circle
          cx="40"
          cy="58"
          r="26"
          fill={`url(#b${id})`}
          stroke="rgba(255,255,255,.28)"
          strokeWidth="1.5"
        />
      )}
      {spec.shape === "star" && (
        <polygon
          points={STAR_POINTS}
          fill={`url(#b${id})`}
          stroke="rgba(255,255,255,.28)"
          strokeWidth="1.5"
        />
      )}
      {spec.shape === "drop" && (
        <path
          d="M40,30 C58,50 62,66 40,86 C18,66 22,50 40,30 Z"
          fill={`url(#b${id})`}
          stroke="rgba(255,255,255,.28)"
          strokeWidth="1.5"
        />
      )}
      {spec.shape === "flake" && (
        <g>
          <g stroke={c} strokeWidth="6" strokeLinecap="round">
            {[0, 60, 120].map((a) => (
              <line
                key={a}
                x1={40 - 26 * Math.cos((a * Math.PI) / 180)}
                y1={58 - 26 * Math.sin((a * Math.PI) / 180)}
                x2={40 + 26 * Math.cos((a * Math.PI) / 180)}
                y2={58 + 26 * Math.sin((a * Math.PI) / 180)}
              />
            ))}
          </g>
          <circle
            cx="40"
            cy="58"
            r="8"
            fill={`url(#b${id})`}
            stroke="rgba(255,255,255,.4)"
            strokeWidth="1.5"
          />
        </g>
      )}
      {(spec.shape === "circle" || spec.shape === "drop") && (
        <ellipse
          cx="31"
          cy="48"
          rx="6"
          ry="9"
          fill="#fff"
          opacity=".35"
          transform="rotate(-18 31 48)"
        />
      )}
    </svg>
  );
}
