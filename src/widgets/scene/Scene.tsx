import { useGame } from "@/entities/game";
import { Garland } from "./Garland";
import { Snow } from "./Snow";

function Forest() {
  const fir = (x: number, y: number, s: number, key: number) => (
    <g key={key} transform={`translate(${x},${y}) scale(${s})`}>
      <path
        d="M0,-92 L26,-40 L14,-40 L34,6 L-34,6 L-14,-40 L-26,-40 Z"
        fill="#0c1430"
      />
      <path d="M0,-92 L12,-68 L-12,-68 Z" fill="#223258" />
    </g>
  );
  const firs: Array<[number, number, number]> = [
    [90, 208, 0.9],
    [180, 214, 0.7],
    [320, 206, 1.15],
    [520, 212, 0.8],
    [700, 204, 1.05],
    [880, 214, 0.75],
    [1060, 206, 1.1],
    [1250, 212, 0.85],
    [1380, 206, 1.0],
  ];
  return (
    <svg
      className="scene-forest"
      viewBox="0 0 1440 260"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden
    >
      <path
        d="M0,200 Q360,178 720,196 T1440,190 L1440,260 L0,260 Z"
        fill="#101a3e"
      />
      {firs.map(([x, y, s], i) => fir(x, y, s, i))}
      <g transform="translate(420,196)">
        <rect x="-30" y="-34" width="60" height="34" fill="#0e1737" />
        <path d="M-36,-34 L0,-58 L36,-34 Z" fill="#1b2a5e" />
        <path
          d="M-36,-34 L0,-58 L36,-34"
          stroke="#31447f"
          strokeWidth="4"
          fill="none"
        />
        <rect
          className="win w1"
          x="-8"
          y="-24"
          width="12"
          height="12"
          fill="#ffc857"
        />
      </g>
      <g transform="translate(1160,198)">
        <rect x="-26" y="-30" width="52" height="30" fill="#0e1737" />
        <path d="M-32,-30 L0,-52 L32,-30 Z" fill="#1b2a5e" />
        <path
          d="M-32,-30 L0,-52 L32,-30"
          stroke="#31447f"
          strokeWidth="4"
          fill="none"
        />
        <rect
          className="win w2"
          x="-6"
          y="-21"
          width="11"
          height="11"
          fill="#ffc857"
        />
      </g>
      <path
        d="M0,224 Q480,206 960,222 T1440,216 L1440,260 L0,260 Z"
        fill="#16224e"
      />
    </svg>
  );
}

export function Scene() {
  const { state } = useGame();
  const withGarland =
    state.screen === "start" ||
    state.screen === "map" ||
    state.screen === "finale";
  return (
    <div className="scene" aria-hidden>
      <div className="scene-aurora">
        <i className="a1" />
        <i className="a2" />
        <i className="a3" />
      </div>
      <div className="scene-stars s1" />
      <div className="scene-stars s2" />
      <div className="scene-moon" />
      <Forest />
      <Snow />
      {withGarland && <Garland />}
    </div>
  );
}
