const COLORS = ["#ff5a6e", "#ffc857", "#3ddc97", "#59c2ff", "#b78cff"];
const POS: Array<[number, number]> = [
  [60, 30],
  [120, 40],
  [180, 47],
  [240, 52],
  [300, 53.5],
  [360, 53],
  [420, 49.5],
  [480, 43.6],
  [540, 35],
  [660, 30],
  [720, 40],
  [780, 47],
  [840, 52],
  [900, 53.5],
  [960, 53],
  [1020, 49.5],
  [1080, 43.6],
  [1140, 35],
];

export function Garland() {
  return (
    <svg
      className="garland"
      viewBox="0 0 1200 110"
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        d="M0,18 Q300,86 600,24 Q900,86 1200,18"
        stroke="#2c3a6e"
        strokeWidth="3"
        fill="none"
      />
      {POS.map(([x, y], i) => (
        <g key={i} transform={`translate(${x},${y + 4})`}>
          <rect x="-3" y="-4" width="6" height="6" rx="1.5" fill="#8fa0c8" />
          <ellipse
            className="gl-b"
            cx="0"
            cy="9"
            rx="6"
            ry="9"
            fill={COLORS[i % COLORS.length]}
            style={{
              animationDelay: `${(i % 9) * 0.33}s`,
              ["--bc" as string]: COLORS[i % COLORS.length],
            }}
          />
        </g>
      ))}
    </svg>
  );
}
