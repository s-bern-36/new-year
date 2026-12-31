import { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (p: P): P => ({
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
  ...p,
});

export const IconSnow = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 2v20M4 6l16 12M20 6L4 18" />
    <path d="M12 2l-2.4 2.4M12 2l2.4 2.4M12 22l-2.4-2.4M12 22l2.4-2.4" />
  </svg>
);
export const IconStar = (p: P) => (
  <svg {...base(p)} stroke="none" fill="currentColor">
    <polygon points="12,2 15,8.5 22,9.3 17,14 18.5,21 12,17.5 5.5,21 7,14 2,9.3 9,8.5" />
  </svg>
);
export const IconNote = (p: P) => (
  <svg {...base(p)} stroke="none" fill="currentColor">
    <circle cx="7" cy="18" r="3" />
    <circle cx="17" cy="16" r="3" />
    <rect x="8.6" y="5" width="2.2" height="13" />
    <rect x="18.6" y="3" width="2.2" height="13" />
    <path d="M8.6 5l12.2-2v4l-12.2 2z" />
  </svg>
);
export const IconLock = (p: P) => (
  <svg {...base(p)}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);
export const IconCheck = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 12.5l5 5L20 6.5" />
  </svg>
);
export const IconX = (p: P) => (
  <svg {...base(p)}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
export const IconBack = (p: P) => (
  <svg {...base(p)}>
    <path d="M15 5l-7 7 7 7" />
  </svg>
);
export const IconPlay = (p: P) => (
  <svg {...base(p)} stroke="none" fill="currentColor">
    <path d="M7 4.5l13 7.5-13 7.5z" />
  </svg>
);
export const IconReplay = (p: P) => (
  <svg {...base(p)}>
    <path d="M4.5 12a7.5 7.5 0 1 0 2.6-5.7" />
    <path d="M4.5 4v5h5" />
  </svg>
);
export const IconMenu = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);
export const IconHome = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 11l8-7 8 7" />
    <path d="M6 9.5V20h12V9.5" />
    <path d="M10 20v-6h4v6" />
  </svg>
);
export const IconHelp = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9.2" />
    <path d="M9.4 9.2a2.6 2.6 0 1 1 3.6 2.4c-.8.35-1.3 1-1.3 1.9v.3" />
    <circle cx="11.8" cy="17" r="0.6" fill="currentColor" />
  </svg>
);
export const IconExpand = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </svg>
);
export const IconSoundOn = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
    <path
      className="waves"
      d="M16 9a4.2 4.2 0 0 1 0 6M18.6 6.4a8 8 0 0 1 0 11.2"
    />
  </svg>
);
export const IconSoundOff = (p: P) => (
  <svg {...base(p)}>
    <path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor" stroke="none" />
    <path d="M16.5 9.5l5 5M21.5 9.5l-5 5" />
  </svg>
);
export const IconMoon = (p: P) => (
  <svg {...base(p)} stroke="none" fill="currentColor">
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />
  </svg>
);
export const IconBell = (p: P) => (
  <svg {...base(p)}>
    <path d="M12 3c-4 0-6 3-6 7v4l-2 3h16l-2-3v-4c0-4-2-7-6-7z" />
    <path d="M10 20a2 2 0 0 0 4 0" />
  </svg>
);
export const IconTreeMini = (p: P) => (
  <svg {...base(p)} stroke="none" fill="currentColor">
    <path d="M12 2l5 7h-3l5 7h-4l4 6H5l4-6H5l5-7H7z" />
    <rect x="10.6" y="20" width="2.8" height="2.4" />
  </svg>
);
export const IconGift = (p: P) => (
  <svg {...base(p)}>
    <rect x="4" y="10" width="16" height="10" rx="1.5" />
    <path d="M12 10v10M4 14h16" />
    <path d="M12 10c-2.5 0-5-1-5-3.2C7 5 8.5 4 10 4.6c1.4.6 2 3 2 5.4zm0 0c2.5 0 5-1 5-3.2C17 5 15.5 4 14 4.6c-1.4.6-2 3-2 5.4z" />
  </svg>
);
export const IconDiamond = (p: P) => (
  <svg {...base(p)} stroke="none" fill="currentColor">
    <rect
      x="6.5"
      y="6.5"
      width="11"
      height="11"
      rx="1.5"
      transform="rotate(45 12 12)"
    />
  </svg>
);
export const IconBall = (p: P) => (
  <svg {...base(p)} stroke="none" fill="currentColor">
    <circle cx="12" cy="13.5" r="7.5" />
    <rect x="10" y="3" width="4" height="4" rx="1" />
  </svg>
);
export const IconClock = (p: P) => (
  <svg {...base(p)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 6.5V12l3.5 2.5" />
  </svg>
);
export const IconSparkle = (p: P) => (
  <svg {...base(p)} stroke="none" fill="currentColor">
    <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z" />
  </svg>
);
