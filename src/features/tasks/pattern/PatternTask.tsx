import { useEffect, useMemo, useRef, useState } from "react";
import { useAudio } from "@/shared/api/audio";
import { OOPS, PRAISE, cycler, vibrate } from "@/shared/lib";
import { Button, Dots } from "@/shared/ui";
import { TaskProps } from "../model/types";
import { Bulb, BulbSpec, COLOR_NAMES, SHAPE_NAMES } from "./Bulb";

const R = "#ff5a6e",
  G = "#ffc857",
  GR = "#3ddc97",
  B = "#59c2ff";
const c = (color: string): BulbSpec => ({ shape: "circle", color });
const s = (color: string): BulbSpec => ({ shape: "star", color });
const f = (color: string): BulbSpec => ({ shape: "flake", color });

interface Round {
  seq: BulbSpec[];
  ans: BulbSpec;
  opts: BulbSpec[];
  group: number;
  hint: string;
}

const KIDS: Round[] = [
  {
    seq: [c(R), c(GR), c(R), c(GR), c(R)],
    ans: c(GR),
    opts: [c(GR), c(R), c(B), s(G)],
    group: 2,
    hint: "Лампочки чередуются: красная, зелёная, красная, зелёная… Следующая — зелёный шар!",
  },
  {
    seq: [s(B), s(B), s(G), s(G), s(B)],
    ans: s(B),
    opts: [s(B), s(G), c(B), s(R)],
    group: 2,
    hint: "Звёзды висят парами: две синие, две золотые… После первой синей идёт вторая синяя!",
  },
];

const ADULT: Round[] = [
  {
    seq: [c(R), s(G), f(B), c(R), s(G)],
    ans: f(B),
    opts: [f(B), f(R), s(B), c(G)],
    group: 3,
    hint: "Повторяется тройка: красный шар, золотая звезда, синяя снежинка.",
  },
  {
    seq: [f(GR), c(GR), f(G), c(G), f(GR)],
    ans: c(GR),
    opts: [c(GR), c(G), f(GR), f(G)],
    group: 2,
    hint: "Цвет идёт парами, а форма чередуется: снежинка, шар, снежинка, шар…",
  },
  {
    seq: [c(R), c(R), c(GR), c(R), c(R), c(GR), c(R)],
    ans: c(R),
    opts: [c(R), c(GR), s(R), f(GR)],
    group: 3,
    hint: "Тройки: красный, красный, зелёный. Началась новая тройка — не хватает второго красного шара.",
  },
];

const WAVE = [4, 12, 18, 20, 18, 12, 4];
const same = (a: BulbSpec, b: BulbSpec) =>
  a.shape === b.shape && a.color === b.color;

export function PatternTask({
  difficulty,
  hintTick,
  say,
  onComplete,
}: TaskProps) {
  const audio = useAudio();
  const rounds = difficulty === "kids" ? KIDS : ADULT;
  const [round, setRound] = useState(0);
  const [dead, setDead] = useState<number[]>([]);
  const [placed, setPlaced] = useState(false);
  const [hint, setHint] = useState(false);
  const mistakes = useRef(0);
  const timers = useRef<number[]>([]);
  const praise = useMemo(() => cycler(PRAISE), []);
  const oops = useMemo(() => cycler(OOPS), []);
  const r = rounds[round];
  const showGroups = difficulty === "kids" || hint;

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  useEffect(() => {
    if (hintTick > 0) {
      setHint(true);
      say(r.hint, "think");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintTick]);

  const pickOpt = (i: number) => {
    if (placed || dead.includes(i)) return;
    if (same(r.opts[i], r.ans)) {
      setPlaced(true);
      audio.sfx.correct();
      say(praise(), "happy");
      timers.current.push(
        window.setTimeout(() => {
          if (round + 1 >= rounds.length) onComplete(mistakes.current);
          else {
            setRound(round + 1);
            setDead([]);
            setPlaced(false);
            setHint(false);
            say("Новая гирлянда! Ищи закономерность.", "info");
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

  const groups: BulbSpec[][] = [];
  if (showGroups) {
    for (let i = 0; i < r.seq.length; i += r.group)
      groups.push(r.seq.slice(i, i + r.group));
  } else groups.push(r.seq);

  let idx = -1;
  return (
    <div className="task task-pattern">
      <div className="task-box">
        <Dots total={rounds.length} current={round} />
        <p className="task-ask">Какая лампочка должна висеть следующей?</p>
        <div className="p-garland">
          <svg
            className="p-wire"
            viewBox="0 0 700 40"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              d="M0,8 Q350,44 700,8"
              stroke="#3b4a86"
              strokeWidth="3"
              fill="none"
            />
          </svg>
          <div className={`p-seq ${showGroups ? "grouped" : ""}`}>
            {groups.map((g, gi) => (
              <div className="p-group" key={gi}>
                {g.map((b, bi) => {
                  idx++;
                  return (
                    <span
                      className="p-slot"
                      key={bi}
                      style={{ transform: `translateY(${WAVE[idx % 7]}px)` }}
                    >
                      <Bulb spec={b} glow={placed} />
                    </span>
                  );
                })}
              </div>
            ))}
            <span
              className={`p-slot p-socket ${placed ? "filled" : ""}`}
              style={{ transform: `translateY(${WAVE[(idx + 1) % 7]}px)` }}
            >
              {placed ? (
                <Bulb spec={r.ans} glow />
              ) : (
                <span className="p-q">?</span>
              )}
            </span>
          </div>
        </div>
        <div className="p-opts">
          {r.opts.map((o, i) => (
            <Button
              key={`${round}-${i}`}
              initial={i === 0}
              className={`p-opt ${dead.includes(i) ? "dead" : ""} ${placed && same(o, r.ans) ? "hit" : ""} ${placed && !same(o, r.ans) ? "quiet" : ""}`}
              {...(dead.includes(i) ? { "data-dead": "" } : {})}
              aria-label={`${COLOR_NAMES[o.color]} ${SHAPE_NAMES[o.shape]}`}
              onClick={() => pickOpt(i)}
            >
              <Bulb spec={o} size={64} />
              <span className="p-cap">
                {COLOR_NAMES[o.color]} {SHAPE_NAMES[o.shape]}
              </span>
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
