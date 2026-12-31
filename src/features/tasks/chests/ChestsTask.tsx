import { useEffect, useMemo, useRef, useState } from "react";
import { useAudio } from "@/shared/api/audio";
import { OOPS, PRAISE, cycler, shade, vibrate } from "@/shared/lib";
import { Button, Dots, IconSnow, IconStar } from "@/shared/ui";
import { TaskProps } from "../model/types";

const COLORS = ["#ff5a6e", "#ffc857", "#59c2ff"];
const NAMES = ["Красный", "Золотой", "Синий"];

interface Round {
  rule: string;
  plates: string[];
  answer: number;
  hint: string;
}

const ONE_TRUE_A: Round = {
  rule: "Только одна надпись — правда",
  plates: ["Звезда здесь", "Звезда не в красном", "Звезды здесь нет"],
  answer: 2,
  hint: "Если звезда в синем: красный врёт, золотой говорит правду, синий врёт. Ровно одна правда — сходится!",
};

const KIDS: Round[] = [
  {
    rule: "Все три надписи — неправда!",
    plates: [
      "Звезда в синем сундуке",
      "Звезды здесь нет",
      "Звезда в красном сундуке",
    ],
    answer: 1,
    hint: "Золотой сундук говорит «звезды здесь нет», но он врёт. Значит, звезда именно в золотом!",
  },
  ONE_TRUE_A,
];
const ADULT: Round[] = [
  ONE_TRUE_A,
  {
    rule: "Только одна надпись — правда",
    plates: ["Звезды здесь нет", "Звезда в красном", "Звезда не в золотом"],
    answer: 1,
    hint: "Проверь золотой: тогда красный говорит правду, а золотой и синий врут. Ровно одна правда!",
  },
];

function ChestArt({
  color,
  open,
  star,
}: {
  color: string;
  open: boolean;
  star: boolean;
}) {
  const gid = `ch${color.slice(1)}`;
  return (
    <svg
      viewBox="0 0 160 130"
      className={`ch-art ${open ? "open" : ""}`}
      aria-hidden
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} />
          <stop offset="100%" stopColor={shade(color, 0.5)} />
        </linearGradient>
      </defs>
      <g className="ch-inside" opacity={open ? 1 : 0}>
        {star ? (
          <g className="ch-star">
            <polygon
              points="80,34 87,52 106,53 91,64 96,83 80,72 64,83 69,64 54,53 73,52"
              fill="#ffd166"
              stroke="#fff3c4"
              strokeWidth="2"
            />
          </g>
        ) : (
          <g className="ch-puff">
            <IconSnowAt />
          </g>
        )}
      </g>
      <rect
        x="14"
        y="58"
        width="132"
        height="58"
        rx="10"
        fill={`url(#${gid})`}
        stroke="rgba(255,255,255,.25)"
        strokeWidth="2"
      />
      <line
        x1="14"
        y1="80"
        x2="146"
        y2="80"
        stroke="rgba(0,0,0,.22)"
        strokeWidth="3"
      />
      <line
        x1="14"
        y1="98"
        x2="146"
        y2="98"
        stroke="rgba(0,0,0,.22)"
        strokeWidth="3"
      />
      <g className="ch-lid">
        <path
          d="M14,58 Q14,26 80,26 Q146,26 146,58 Z"
          fill={color}
          stroke="rgba(255,255,255,.35)"
          strokeWidth="2"
        />
        <path
          d="M24,44 Q40,32 80,32"
          stroke="rgba(255,255,255,.4)"
          strokeWidth="4"
          fill="none"
          strokeLinecap="round"
        />
      </g>
      <rect
        x="70"
        y="50"
        width="20"
        height="26"
        rx="5"
        fill="#ffd166"
        stroke="#b8860b"
        strokeWidth="1.5"
      />
      <circle cx="80" cy="60" r="3" fill="#1b2340" />
      <rect x="78.6" y="60" width="2.8" height="7" fill="#1b2340" />
    </svg>
  );
}

const IconSnowAt = () => (
  <g stroke="#bfe3ff" strokeWidth="4" strokeLinecap="round">
    <path d="M80 44v36M64 52l32 20M96 52L64 72" />
  </g>
);

export function ChestsTask({
  difficulty,
  hintTick,
  say,
  onComplete,
}: TaskProps) {
  const audio = useAudio();
  const rounds = difficulty === "kids" ? KIDS : ADULT;
  const [round, setRound] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);
  const [empty, setEmpty] = useState<number[]>([]);
  const [won, setWon] = useState(false);
  const mistakes = useRef(0);
  const timers = useRef<number[]>([]);
  const praise = useMemo(() => cycler(PRAISE), []);
  const oops = useMemo(() => cycler(OOPS), []);
  const r = rounds[round];

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  useEffect(() => {
    if (hintTick > 0) say(r.hint, "think");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintTick]);

  const openChest = (i: number) => {
    if (won || empty.includes(i) || opened !== null) return;
    audio.sfx.whoosh();
    setOpened(i);
    if (i === r.answer) {
      setWon(true);
      timers.current.push(
        window.setTimeout(() => {
          audio.sfx.fanfare();
        }, 350),
      );
      say(`${praise()} Звезда нашлась!`, "happy");
      timers.current.push(
        window.setTimeout(() => {
          if (round + 1 >= rounds.length) onComplete(mistakes.current);
          else {
            setRound(round + 1);
            setOpened(null);
            setEmpty([]);
            setWon(false);
            say("Новые сундуки, новые надписи. Кто говорит правду?", "info");
          }
        }, 1700),
      );
    } else {
      mistakes.current++;
      timers.current.push(window.setTimeout(() => audio.sfx.wrong(), 300));
      vibrate(60);
      say(`${oops()} В этом сундуке пусто.`, "oops");
      timers.current.push(
        window.setTimeout(() => {
          setEmpty((e) => [...e, i]);
          setOpened(null);
        }, 1100),
      );
    }
  };

  return (
    <div className="task task-chests">
      <div className="task-box">
        <Dots total={rounds.length} current={round} />
        <div className="ch-rule">
          <IconStar /> {r.rule}
        </div>
        <p className="task-ask">В каком сундуке спрятана звезда?</p>
        <div className="ch-row">
          {COLORS.map((color, i) => (
            <Button
              key={`${round}-${i}`}
              initial={i === 0}
              className={`ch-chest ${empty.includes(i) ? "dead" : ""} ${opened === i && i === r.answer ? "hit" : ""}`}
              {...(empty.includes(i) || won ? { "data-dead": "" } : {})}
              aria-label={`${NAMES[i]} сундук: ${r.plates[i]}`}
              onClick={() => openChest(i)}
            >
              <ChestArt
                color={color}
                open={opened === i}
                star={i === r.answer}
              />
              <span className="ch-name">{NAMES[i]}</span>
              <span className="ch-plate">«{r.plates[i]}»</span>
              {empty.includes(i) && (
                <span className="ch-empty">
                  <IconSnow /> Пусто!
                </span>
              )}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
