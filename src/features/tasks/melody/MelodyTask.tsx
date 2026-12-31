import { useEffect, useMemo, useRef, useState } from "react";
import { useAudio } from "@/shared/api/audio";
import {
  MELODIES,
  MelodyNote,
  OOPS,
  PRAISE,
  cycler,
  shuffle,
  vibrate,
} from "@/shared/lib";
import {
  Button,
  Dots,
  IconBell,
  IconGift,
  IconMoon,
  IconPlay,
  IconTreeMini,
} from "@/shared/ui";
import { TaskProps } from "../model/types";

type Cover = "bell" | "moon" | "tree" | "gift";
interface Opt {
  t: string;
  icon: Cover;
  ok?: boolean;
}
interface Round {
  id: keyof typeof MELODIES;
  opts: Opt[];
  hint: string;
}

const ROUNDS: Round[] = [
  {
    id: "jingle",
    opts: [
      { t: "Бубенцы (Jingle Bells)", icon: "bell", ok: true },
      { t: "В лесу родилась ёлочка", icon: "tree" },
      { t: "Тихая ночь", icon: "moon" },
    ],
    hint: "Эта песня про бубенцы и сани: «Динь-динь-динь, динь-динь-динь!»",
  },
  {
    id: "silent",
    opts: [
      { t: "Тихая ночь", icon: "moon", ok: true },
      { t: "Бубенцы (Jingle Bells)", icon: "bell" },
      { t: "В лесу родилась ёлочка", icon: "tree" },
    ],
    hint: "Это колыбельная: «Тихая ночь, дивная ночь… Всё спит, лишь не спит…»",
  },
  {
    id: "wish",
    opts: [
      { t: "We Wish You a Merry Christmas", icon: "gift", ok: true },
      { t: "Тихая ночь", icon: "moon" },
      { t: "Бубенцы (Jingle Bells)", icon: "bell" },
    ],
    hint: "Английское пожелание: «Мы желаем вам счастливого Рождества!»",
  },
];

function CoverIcon({ icon }: { icon: Cover }) {
  switch (icon) {
    case "bell":
      return <IconBell />;
    case "moon":
      return <IconMoon />;
    case "tree":
      return <IconTreeMini />;
    case "gift":
      return <IconGift />;
  }
}

function Gramophone({ playing }: { playing: boolean }) {
  return (
    <svg
      viewBox="0 0 200 170"
      className={`m-gram ${playing ? "playing" : ""}`}
      aria-hidden
    >
      <defs>
        <linearGradient id="hornG" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffd166" />
          <stop offset="100%" stopColor="#e8a13d" />
        </linearGradient>
        <linearGradient id="woodG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#a06a3d" />
          <stop offset="100%" stopColor="#6b4326" />
        </linearGradient>
      </defs>
      <rect x="40" y="122" width="120" height="34" rx="8" fill="url(#woodG)" />
      <rect
        x="46"
        y="128"
        width="108"
        height="4"
        rx="2"
        fill="rgba(255,255,255,.15)"
      />
      <ellipse cx="100" cy="120" rx="46" ry="10" fill="#1b2340" />
      <ellipse cx="100" cy="118" rx="38" ry="7.5" fill="#2a3558" />
      <ellipse cx="100" cy="117" rx="10" ry="2.6" fill="#ffd166" />
      <path
        d="M96,114 Q60,92 44,52 Q80,20 130,26 Q172,34 168,64 Q150,98 108,110 Z"
        fill="url(#hornG)"
        stroke="#caa64a"
        strokeWidth="3"
      />
      <path
        d="M60,44 Q90,30 130,34"
        stroke="rgba(255,255,255,.45)"
        strokeWidth="4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M100,118 Q122,102 132,82"
        stroke="#caa64a"
        strokeWidth="8"
        fill="none"
        strokeLinecap="round"
      />
      {playing && (
        <g className="m-notes" fill="#bfe3ff">
          <g className="mf f1">
            <circle cx="150" cy="30" r="4" />
            <rect x="153" y="12" width="2.4" height="18" />
          </g>
          <g className="mf f2">
            <circle cx="170" cy="46" r="3.4" />
            <rect x="172.6" y="30" width="2.2" height="16" />
          </g>
          <g className="mf f3">
            <circle cx="136" cy="14" r="3" />
            <rect x="138.4" y="0" width="2" height="14" />
          </g>
        </g>
      )}
    </svg>
  );
}

export function MelodyTask({
  difficulty,
  hintTick,
  say,
  onComplete,
}: TaskProps) {
  const audio = useAudio();
  const base = difficulty === "kids" ? ROUNDS.slice(0, 2) : ROUNDS;
  const rounds = useMemo(
    () => base.map((r) => ({ ...r, opts: shuffle(r.opts) })),
    [base],
  );
  const [round, setRound] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [dead, setDead] = useState<number[]>([]);
  const [hit, setHit] = useState<number | null>(null);
  const mistakes = useRef(0);
  const timers = useRef<number[]>([]);
  const praise = useMemo(() => cycler(PRAISE), []);
  const oops = useMemo(() => cycler(OOPS), []);
  const r = rounds[round];
  const mel = MELODIES[r.id];

  const play = () => {
    setPlaying(true);
    say("Слушай внимательно…", "info");
    audio.playMelody(mel.snippet as MelodyNote[], {
      bpm: mel.bpm,
      instrument: "bell",
      volume: 0.24,
      onEnd: () => setPlaying(false),
    });
  };

  useEffect(() => {
    timers.current.push(window.setTimeout(play, 600));
    return () => {
      timers.current.forEach(clearTimeout);
      timers.current = [];
      audio.stopMelody();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  useEffect(() => {
    if (hintTick > 0) say(r.hint, "think");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintTick]);

  const pick = (i: number) => {
    if (hit !== null || dead.includes(i)) return;
    if (r.opts[i].ok) {
      setHit(i);
      audio.stopMelody();
      setPlaying(false);
      audio.sfx.correct();
      say(`${praise()} Это «${mel.title}»!`, "happy");
      timers.current.push(
        window.setTimeout(() => {
          if (round + 1 >= rounds.length) onComplete(mistakes.current);
          else {
            setRound(round + 1);
            setDead([]);
            setHit(null);
          }
        }, 1300),
      );
    } else {
      mistakes.current++;
      audio.sfx.wrong();
      vibrate(60);
      setDead((d) => [...d, i]);
      say(oops(), "oops");
    }
  };

  return (
    <div className="task task-melody">
      <div className="task-box">
        <Dots total={rounds.length} current={round} />
        <div className="m-stage">
          <Gramophone playing={playing} />
          <Button
            variant="primary"
            size="lg"
            initial
            {...(playing ? { "data-dead": "", disabled: true } : {})}
            onClick={play}
          >
            <IconPlay /> {playing ? "Играет…" : "Слушать мелодию"}
          </Button>
        </div>
        <p className="task-ask">Что за песня звучит в граммофоне?</p>
        <div className="m-opts">
          {r.opts.map((o, i) => (
            <Button
              key={`${round}-${i}`}
              variant="ice"
              className={`m-opt ${dead.includes(i) ? "dead" : ""} ${hit === i ? "hit" : ""} ${hit !== null && hit !== i ? "quiet" : ""}`}
              {...(dead.includes(i) ? { "data-dead": "" } : {})}
              onClick={() => pick(i)}
            >
              <span className="m-ico">
                <CoverIcon icon={o.icon} />
              </span>
              <span>{o.t}</span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
