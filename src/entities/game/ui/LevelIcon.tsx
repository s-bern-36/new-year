import { LevelKind } from "../model/types";

export function LevelIcon({ kind }: { kind: LevelKind }) {
  switch (kind) {
    case "pattern":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path
            d="M4 12 Q24 26 44 12"
            stroke="currentColor"
            strokeWidth="2.5"
            fill="none"
          />
          <circle cx="12" cy="22" r="6" fill="#ff5a6e" />
          <circle cx="24" cy="27" r="6" fill="#ffc857" />
          <circle cx="36" cy="22" r="6" fill="#59c2ff" />
          <rect x="10" y="13" width="4" height="4" fill="#93a3c8" />
          <rect x="22" y="18" width="4" height="4" fill="#93a3c8" />
          <rect x="34" y="13" width="4" height="4" fill="#93a3c8" />
        </svg>
      );
    case "bells":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path
            d="M24 6c-8 0-12 6-12 14v8l-4 6h32l-4-6v-8c0-8-4-14-12-14z"
            fill="currentColor"
          />
          <circle cx="24" cy="38" r="4" fill="#ffd166" />
          <circle cx="24" cy="6" r="3" fill="#ffd166" />
        </svg>
      );
    case "cipher":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <g stroke="currentColor" strokeWidth="3" strokeLinecap="round">
            <path d="M24 6v36M9 14l30 20M39 14L9 34" />
          </g>
          <circle cx="24" cy="24" r="7" fill="#ffd166" />
          <text
            x="24"
            y="28.5"
            textAnchor="middle"
            fontSize="11"
            fontWeight="900"
            fill="#1b2340"
            fontFamily="Nunito, sans-serif"
          >
            А
          </text>
        </svg>
      );
    case "melody":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path
            d="M20 34 Q10 26 8 12 Q22 4 34 10 Q44 16 40 26 Q34 34 24 36 Z"
            fill="currentColor"
          />
          <path
            d="M22 36 Q28 32 30 24"
            stroke="#ffd166"
            strokeWidth="3.5"
            fill="none"
            strokeLinecap="round"
          />
          <rect x="12" y="36" width="26" height="7" rx="2.5" fill="#8a5a33" />
        </svg>
      );
    case "chests":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path d="M8 22 Q8 10 24 10 Q40 10 40 22 Z" fill="currentColor" />
          <rect
            x="8"
            y="22"
            width="32"
            height="17"
            rx="3"
            fill="currentColor"
            opacity=".75"
          />
          <rect x="20" y="19" width="8" height="10" rx="2" fill="#ffd166" />
          <circle cx="24" cy="24" r="1.8" fill="#1b2340" />
        </svg>
      );
    case "chimes":
      return (
        <svg viewBox="0 0 48 48" aria-hidden>
          <path d="M8 16 L24 5 L40 16 Z" fill="#ff5a6e" />
          <rect
            x="11"
            y="16"
            width="26"
            height="27"
            rx="3"
            fill="currentColor"
          />
          <circle cx="24" cy="29" r="9.5" fill="#f4f7ff" />
          <path
            d="M24 23.5V29l4 2.5"
            stroke="#1b2340"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
  }
}
