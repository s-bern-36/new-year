import { useId } from "react";
import { range } from "@/shared/lib/utils";

export function Snowman({ className = "" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg className={`snowman ${className}`} viewBox="0 0 140 170" aria-hidden>
      <defs>
        <radialGradient id={`sn${id}`} cx="38%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="70%" stopColor="#eef3ff" />
          <stop offset="100%" stopColor="#c9d8f4" />
        </radialGradient>
        <linearGradient id={`car${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffb066" />
          <stop offset="100%" stopColor="#ff7a3d" />
        </linearGradient>
      </defs>
      <ellipse cx="70" cy="161" rx="36" ry="7" fill="rgba(8,12,32,.4)" />
      <g className="sm-arm-l">
        <path
          d="M47,88 L22,72 M22,72 L13,66 M22,72 L15,79"
          stroke="#7a4a2b"
          strokeWidth="3.4"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <g className="sm-arm-r">
        <path
          d="M93,88 L118,72 M118,72 L127,66 M118,72 L125,79"
          stroke="#7a4a2b"
          strokeWidth="3.4"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      <circle cx="70" cy="128" r="32" fill={`url(#sn${id})`} />
      <circle cx="70" cy="88" r="25" fill={`url(#sn${id})`} />
      <circle cx="70" cy="52" r="19" fill={`url(#sn${id})`} />
      <circle cx="70" cy="84" r="2.3" fill="#20294a" />
      <circle cx="70" cy="95" r="2.3" fill="#20294a" />
      <rect x="52" y="65" width="36" height="9" rx="4.5" fill="#e6394a" />
      <rect x="76" y="70" width="9" height="21" rx="4" fill="#e6394a" />
      <rect x="76" y="86" width="9" height="4" fill="#ffc857" />
      <path d="M50,46 Q50,25 70,25 Q90,25 90,46 Z" fill="#e6394a" />
      <rect x="47" y="42" width="46" height="9" rx="4.5" fill="#f4f7ff" />
      <circle cx="70" cy="23" r="5.5" fill="#ffd166" />
      <g className="sm-eyes">
        <circle cx="63" cy="51" r="2.3" fill="#1b2340" />
        <circle cx="77" cy="51" r="2.3" fill="#1b2340" />
      </g>
      <circle cx="59" cy="58" r="3" fill="rgba(255,120,140,.35)" />
      <circle cx="81" cy="58" r="3" fill="rgba(255,120,140,.35)" />
      <path d="M70,54 L89,59 L70,61 Z" fill={`url(#car${id})`} />
      <circle cx="64" cy="63.5" r="1.3" fill="#1b2340" />
      <circle cx="70" cy="65.5" r="1.3" fill="#1b2340" />
      <circle cx="76" cy="63.5" r="1.3" fill="#1b2340" />
    </svg>
  );
}

const TREE_BULBS: Array<[number, number]> = [
  [85, 105],
  [135, 108],
  [70, 160],
  [110, 152],
  [150, 163],
  [55, 236],
  [95, 226],
  [135, 233],
  [170, 241],
];
const BULB_COLORS = ["#ffc857", "#ff5a6e", "#59c2ff", "#ff8bd0", "#bfe3ff"];

export function Tree({
  lit = true,
  className = "",
}: {
  lit?: boolean;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  return (
    <svg
      className={`tree-art ${lit ? "lit" : ""} ${className}`}
      viewBox="0 0 220 300"
      aria-hidden
    >
      <defs>
        <linearGradient id={`tg${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2fbf8f" />
          <stop offset="100%" stopColor="#0f7a52" />
        </linearGradient>
        <radialGradient id={`ts${id}`} cx="40%" cy="35%" r="80%">
          <stop offset="0%" stopColor="#fff3c4" />
          <stop offset="60%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#f5a623" />
        </radialGradient>
      </defs>
      <ellipse cx="110" cy="288" rx="86" ry="10" fill="rgba(8,12,32,.45)" />
      <rect x="98" y="248" width="24" height="36" rx="4" fill="#6b4326" />
      <path d="M110,140 L192,250 Q110,236 28,250 Z" fill={`url(#tg${id})`} />
      <path d="M110,85 L172,175 Q110,162 48,175 Z" fill={`url(#tg${id})`} />
      <path d="M110,40 L155,115 Q110,105 65,115 Z" fill={`url(#tg${id})`} />
      <path
        d="M28,250 Q110,236 192,250"
        stroke="#eef4ff"
        strokeWidth="7"
        strokeLinecap="round"
        fill="none"
        opacity=".9"
      />
      <path
        d="M48,175 Q110,162 172,175"
        stroke="#eef4ff"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        opacity=".9"
      />
      <path
        d="M65,115 Q110,105 155,115"
        stroke="#eef4ff"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        opacity=".9"
      />
      {TREE_BULBS.map(([x, y], i) => (
        <circle
          key={i}
          className="tree-bulb"
          cx={x}
          cy={y}
          r="5.5"
          fill={lit ? BULB_COLORS[i % BULB_COLORS.length] : "#33406e"}
          style={{
            animationDelay: `${i * 0.22}s`,
            ["--bc" as string]: BULB_COLORS[i % BULB_COLORS.length],
          }}
        />
      ))}
      <g className="tree-star">
        <g
          className="rays"
          stroke="#ffd166"
          strokeWidth="2.5"
          strokeLinecap="round"
          opacity={lit ? 0.9 : 0}
        >
          {range(8).map((i) => {
            const a = (i * Math.PI) / 4;
            return (
              <line
                key={i}
                x1={110 + Math.cos(a) * 17}
                y1={28 + Math.sin(a) * 17}
                x2={110 + Math.cos(a) * 26}
                y2={28 + Math.sin(a) * 26}
              />
            );
          })}
        </g>
        <polygon
          points="110,12 114.7,22.6 126,23.4 117.4,30.9 120.2,42 110,36 99.8,42 102.6,30.9 94,23.4 105.3,22.6"
          fill={lit ? `url(#ts${id})` : "#3a4a7c"}
        />
      </g>
      <g>
        <rect x="52" y="258" width="36" height="27" rx="3" fill="#e6394a" />
        <rect x="66" y="258" width="8" height="27" fill="#ffd166" />
        <rect x="52" y="268" width="36" height="6" fill="#ffd166" />
        <rect x="132" y="262" width="42" height="24" rx="3" fill="#3a8fe0" />
        <rect x="149" y="262" width="8" height="24" fill="#f4f7ff" />
      </g>
    </svg>
  );
}
