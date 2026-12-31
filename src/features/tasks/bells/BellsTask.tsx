import { useEffect, useMemo, useRef, useState } from "react";
import { useAudio } from "@/shared/api/audio";
import { OOPS, PRAISE, SOLFEGE, cycler, shade, vibrate } from "@/shared/lib";
import { Button, Dots, IconPlay } from "@/shared/ui";
import { TaskProps } from "../model/types";

const BELLS = [
  { m: 72, color: "#ff5a6e" },
  { m: 74, color: "#ffc857" },
  { m: 76, color: "#3ddc97" },
  { m: 79, color: "#59c2ff" },
];
const KIDS_SEQS = [
  [0, 2],
  [0, 1, 2],
  [2, 1, 3, 0],
];
const ADULT_SEQS = [
  [0, 2, 1],
  [3, 1, 2, 0],
  [0, 1, 3, 2, 3],
];

function BellArt({ color, ringing }: { color: string; ringing: boolean }) {
  return (
    <svg
      viewBox="0 0 120 140"
      className={`b-art ${ringing ? "ring" : ""}`}
      style={{ ["--bc" as string]: color }}
      aria-hidden
    >
      <defs>
        <linearGradient id={`bg${color.slice(1)}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} />
          <stop offset="100%" stopColor={shade(color, 0.55)} />
        </linearGradient>
      </defs>
      <line x1="60" y1="0" x2="60" y2="18" stroke="#8a5a33" strokeWidth="4" />
      <circle cx="60" cy="22" r="6" fill="#ffd166" />
      <path
        d="M30,86 Q30,38 60,34 Q90,38 90,86 L96,98 Q60,110 24,98 Z"
        fill={`url(#bg${color.slice(1)})`}
        stroke="rgba(255,255,255,.3)"
        strokeWidth="2"
      />
      <ellipse
        cx="47"
        cy="55"
        rx="7"
        ry="14"
        fill="#fff"
        opacity=".3"
        transform="rotate(-12 47 55)"
      />
      <circle className="b-clapper" cx="60" cy="106" r="7.5" fill="#ffd166" />
    </svg>
  );
}

export function BellsTask({
  difficulty,
  hintTick,
  say,
  onComplete,
}: TaskProps) {
  const audio = useAudio();
  const seqs = difficulty === "kids" ? KIDS_SEQS : ADULT_SEQS;
  const [round, setRound] = useState(0);
  const [mode, setMode] = useState<"listen" | "repeat" | "wait">("wait");
  const [flash, setFlash] = useState(-1);
  const [pos, setPos] = useState(0);
  const mistakes = useRef(0);
  const timers = useRef<number[]>([]);
  const bellRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const praise = useMemo(() => cycler(PRAISE), []);
  const oops = useMemo(() => cycler(OOPS), []);
  const seq = seqs[round];

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const playSeq = () => {
    setMode("listen");
    setPos(0);
    say("Слушай мелодию Снегурочки…", "info");
    audio.playMelody(
      seq.map((i) => ({ m: BELLS[i].m, d: 1 })),
      {
        bpm: difficulty === "kids" ? 100 : 125,
        instrument: "bell",
        volume: 0.26,
        onStep: (i) => setFlash(i < 0 ? -1 : seq[i]),
        onEnd: () => {
          setMode("repeat");
          say("Твоя очередь! Повтори мелодию.", "happy");
        },
      },
    );
  };

  useEffect(() => {
    timers.current.push(window.setTimeout(playSeq, 700));
    return () => {
      clearTimers();
      audio.stopMelody();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  useEffect(() => {
    if (mode === "repeat") bellRefs.current[0]?.focus({ preventScroll: true });
  }, [mode]);

  useEffect(() => {
    if (hintTick > 0) {
      const names = seq
        .slice(0, 2)
        .map((i) => SOLFEGE[BELLS[i].m])
        .join(", ");
      say(
        `Подсказка: мелодия начинается с нот ${names}. Слушай ещё раз!`,
        "think",
      );
      if (mode === "repeat") playSeq();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintTick]);

  const press = (i: number) => {
    if (mode !== "repeat") return;
    audio.bell(BELLS[i].m);
    setFlash(i);
    timers.current.push(window.setTimeout(() => setFlash(-1), 260));
    if (i === seq[pos]) {
      const nextPos = pos + 1;
      setPos(nextPos);
      if (nextPos === seq.length) {
        setMode("wait");
        audio.sfx.correct();
        say(praise(), "happy");
        timers.current.push(
          window.setTimeout(() => {
            if (round + 1 >= seqs.length) onComplete(mistakes.current);
            else setRound(round + 1);
          }, 1000),
        );
      }
    } else {
      mistakes.current++;
      setMode("wait");
      vibrate(60);
      timers.current.push(window.setTimeout(() => audio.sfx.wrong(), 150));
      say(`${oops()} Послушай ещё раз.`, "oops");
      timers.current.push(window.setTimeout(playSeq, 1000));
    }
  };

  return (
    <div className="task task-bells">
      <div className="task-box">
        <Dots total={seqs.length} current={round} />
        <div className={`status-banner ${mode}`}>
          {mode === "listen"
            ? "🎧 Слушай…"
            : mode === "repeat"
              ? `Повтори! Нота ${Math.min(pos + 1, seq.length)} из ${seq.length}`
              : "Отлично!"}
        </div>
        <div className="b-row">
          {BELLS.map((b, i) => (
            <Button
              key={i}
              ref={(el) => {
                bellRefs.current[i] = el;
              }}
              initial={i === 0}
              className={`b-bell ${flash === i ? "ring" : ""}`}
              {...(mode !== "repeat" ? { "data-dead": "" } : {})}
              aria-label={`Колокольчик ${SOLFEGE[b.m]}`}
              onClick={() => press(i)}
            >
              <BellArt color={b.color} ringing={flash === i} />
              <span className="b-name">{SOLFEGE[b.m]}</span>
            </Button>
          ))}
        </div>
        <div className="b-progress" aria-hidden>
          {seq.map((_, i) => (
            <i key={i} className={i < pos ? "on" : ""} />
          ))}
        </div>
        <div className="b-controls">
          <Button
            variant="ice"
            {...(mode !== "repeat" ? { "data-dead": "", disabled: true } : {})}
            onClick={playSeq}
          >
            <IconPlay /> Послушать ещё раз
          </Button>
        </div>
      </div>
    </div>
  );
}
