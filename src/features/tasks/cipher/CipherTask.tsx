import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useAudio } from "@/shared/api/audio";
import { OOPS, PRAISE, cycler, shuffle, vibrate } from "@/shared/lib";
import {
  Button,
  Dots,
  IconBall,
  IconBell,
  IconDiamond,
  IconMoon,
  IconSnow,
  IconStar,
  IconTreeMini,
} from "@/shared/ui";
import { TaskProps } from "../model/types";

type Sym = "flake" | "star" | "moon" | "tree" | "ball" | "diamond" | "bell";
const SYMBOLS: Sym[] = [
  "flake",
  "star",
  "moon",
  "tree",
  "ball",
  "diamond",
  "bell",
];
const CHIP_NOTES = [72, 74, 76, 79, 81, 84, 86, 88];

function SymbolIcon({ sym }: { sym: Sym }) {
  switch (sym) {
    case "flake":
      return <IconSnow />;
    case "star":
      return <IconStar />;
    case "moon":
      return <IconMoon />;
    case "tree":
      return <IconTreeMini />;
    case "ball":
      return <IconBall />;
    case "diamond":
      return <IconDiamond />;
    case "bell":
      return <IconBell />;
  }
}

interface Chip {
  letter: string;
  sym: Sym;
  target: number;
}
interface Round {
  word: string;
  opts: string[];
  map: Array<{ ch: string; sym: Sym }>;
  hint: string;
  chips: Chip[];
}

function build(
  word: string,
  opts: string[],
  hint: string,
): Omit<Round, "chips"> {
  const letters = Array.from(new Set(word.split("")));
  return {
    word,
    opts,
    hint,
    map: letters.map((ch, i) => ({ ch, sym: SYMBOLS[i % SYMBOLS.length] })),
  };
}

const KIDS: Array<Omit<Round, "chips">> = [
  build(
    "ЁЛКА",
    ["ЁЛКА", "ЁЖИК", "ЛАМПА"],
    "Слово начинается на Ё и заканчивается на А. Что мы наряжаем на праздник?",
  ),
  build(
    "ЗИМА",
    ["ЗИМА", "ЛИСА", "ЗАЯЦ"],
    "Начинается с З, заканчивается на А. Время года, когда мы лепим снеговика!",
  ),
];
const ADULT: Array<Omit<Round, "chips">> = [
  build(
    "СНЕЖИНКА",
    ["СНЕЖИНКА", "СНЕГОВИК", "СУГРОБ"],
    "Первая буква — С, последняя — А, а буква Н встречается дважды. Она тихо падает с неба.",
  ),
  build(
    "ПОДАРОК",
    ["ПОДАРОК", "ПАРОХОД", "КОРОБКА"],
    "Первая — П, последняя — К, буква О — дважды. Его находят под ёлкой!",
  ),
  build(
    "КУРАНТЫ",
    ["КУРАНТЫ", "КАРАУЛ", "ТУРНИК"],
    "Первая — К, последняя — Ы. Они бьют двенадцать раз в новогоднюю ночь!",
  ),
];

/** Перемешиваем буквы так, чтобы ни одна не осталась на своём месте. */
function makeChips(word: string, map: Array<{ ch: string; sym: Sym }>): Chip[] {
  const chips: Chip[] = word.split("").map((letter, target) => ({
    letter,
    target,
    sym: map.find((m) => m.ch === letter)?.sym ?? "flake",
  }));
  const matches = (arr: Chip[]) =>
    arr.reduce((s, c, i) => s + (c.letter === word[i] ? 1 : 0), 0);
  let best = shuffle(chips);
  let bestM = matches(best);
  for (let k = 0; k < 90 && bestM > 0; k++) {
    const t = shuffle(chips);
    const m = matches(t);
    if (m < bestM) {
      best = t;
      bestM = m;
    }
  }
  return best;
}

export function CipherTask({
  difficulty,
  hintTick,
  say,
  onComplete,
}: TaskProps) {
  const audio = useAudio();
  const kids = difficulty === "kids";
  const base = kids ? KIDS : ADULT;
  const rounds = useMemo<Round[]>(
    () =>
      base.map((r) => ({
        ...r,
        opts: shuffle(r.opts),
        chips: makeChips(r.word, r.map),
      })),
    [base],
  );

  const [round, setRound] = useState(0);
  const [revealed, setRevealed] = useState<number[]>([]);
  const [ping, setPing] = useState(-1);
  const [dead, setDead] = useState<number[]>([]);
  const [hit, setHit] = useState<string | null>(null);
  const [hintOn, setHintOn] = useState(false);
  const [layout, setLayout] = useState<{
    chip: number;
    gap: number;
    offset: number;
    h: number;
  } | null>(null);
  const mistakes = useRef(0);
  const timers = useRef<number[]>([]);
  const codeRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const praise = useMemo(() => cycler(PRAISE), []);
  const oops = useMemo(() => cycler(OOPS), []);
  const r = rounds[round];

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  /* Раскладка перепутанных букв: измеряем контейнер, считаем ширину фишки. */
  useLayoutEffect(() => {
    const el = codeRef.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const n = r.chips.length;
      if (!w || !n) return;
      const gap = Math.max(6, Math.min(16, w * 0.015));
      const chip = Math.max(24, Math.min(84, (w - gap * (n - 1)) / n));
      const total = chip * n + gap * (n - 1);
      const offset = Math.max(0, (w - total) / 2);
      setLayout({ chip, gap, offset, h: Math.round(chip * 1.22) });
    };
    measure();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(measure)
        : null;
    ro?.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [round, r.chips.length]);

  /* Фокус пульта: взрослым — на первый значок, детям — на первый вариант. */
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      rootRef.current
        ?.querySelector<HTMLElement>("[data-nav-initial]")
        ?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(id);
  }, [round]);

  useEffect(() => {
    if (hintTick > 0) {
      setHintOn(true);
      say(r.hint, "think");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintTick]);

  const isOpen = (i: number) => kids || hintOn || !!hit || revealed.includes(i);

  const pressChip = (i: number) => {
    if (hit) return;
    audio.bell(CHIP_NOTES[i % CHIP_NOTES.length]);
    setPing(i);
    timers.current.push(window.setTimeout(() => setPing(-1), 320));
    if (!kids) setRevealed((v) => (v.includes(i) ? v : [...v, i]));
  };

  const pickWord = (i: number) => {
    if (hit || dead.includes(i)) return;
    const w = r.opts[i];
    if (w === r.word) {
      setHit(w);
      audio.sfx.correct();
      say(`${praise()} Буквы встали на места — это «${w}»!`, "happy");
      timers.current.push(
        window.setTimeout(() => {
          if (round + 1 >= rounds.length) onComplete(mistakes.current);
          else {
            setRound(round + 1);
            setRevealed([]);
            setPing(-1);
            setDead([]);
            setHit(null);
            setHintOn(false);
            say("Новое слово! Вьюговей снова перепутал все буквы.", "info");
          }
        }, 2100),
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
    <div className="task task-cipher" ref={rootRef}>
      <div className="task-box">
        <Dots total={rounds.length} current={round} />
        <p className="task-ask">
          {kids
            ? "Буквы перепутались местами! Догадайся, какое слово спрятано"
            : "Нажимай на значки, чтобы открыть буквы — и распутай слово"}
        </p>

        <div className="c-table">
          {r.map.map((m, i) => (
            <div key={i} className="c-chip">
              <SymbolIcon sym={m.sym} />
              <span className="c-eq">=</span>
              <b>{m.ch}</b>
            </div>
          ))}
        </div>

        <div
          className="c-code"
          ref={codeRef}
          style={layout ? { height: layout.h } : undefined}
          aria-label="Перепутанные зашифрованные буквы"
        >
          {r.chips.map((c, i) => {
            const open = isOpen(i);
            const slot = hit ? c.target : i;
            return (
              <button
                key={`${round}-${i}`}
                data-nav=""
                {...(!kids && i === 0 ? { "data-nav-initial": "" } : {})}
                {...(hit ? { "data-dead": "" } : {})}
                className={`c-code-chip ${open ? "open" : ""} ${hit ? "solved" : ""} ${hintOn && !hit && c.target === 0 ? "pulse" : ""} ${ping === i ? "ping" : ""}`}
                style={
                  layout
                    ? {
                        width: layout.chip,
                        height: layout.h,
                        left: layout.offset + slot * (layout.chip + layout.gap),
                        zIndex: slot,
                        transitionDelay: hit ? `${i * 70}ms` : "0ms",
                        animationDelay: hit ? `${i * 70}ms` : undefined,
                        ["--fs" as string]: `${Math.round(layout.chip * 0.42)}px`,
                      }
                    : { visibility: "hidden" }
                }
                aria-label={
                  open
                    ? `Буква ${c.letter}`
                    : `Зашифрованная буква ${i + 1}. Нажми, чтобы открыть`
                }
                onClick={() => pressChip(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse")
                    e.currentTarget.focus({ preventScroll: true });
                }}
              >
                <span className="c-face c-front">
                  <SymbolIcon sym={c.sym} />
                </span>
                <span className="c-face c-back">
                  <b>{c.letter}</b>
                </span>
                <span className="c-idx">{slot + 1}</span>
              </button>
            );
          })}
        </div>

        <p className="c-tip">
          {hit
            ? `Слово собрано: «${hit}»!`
            : kids
              ? "Буквы стоят не по порядку — собери из них слово и выбери ответ"
              : "Значок = буква по таблице сверху. Порядок букв перепутан!"}
        </p>

        <div className="c-opts">
          {r.opts.map((w, i) => (
            <Button
              key={`${round}-${i}`}
              initial={kids && i === 0}
              variant="ice"
              className={`c-opt ${dead.includes(i) ? "dead" : ""} ${hit === w ? "hit" : ""} ${hit && hit !== w ? "quiet" : ""}`}
              {...(dead.includes(i) ? { "data-dead": "" } : {})}
              onClick={() => pickWord(i)}
            >
              {w}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
