import { useEffect, useMemo, useRef, useState } from "react";
import { useAudio } from "@/shared/api/audio";
import { OOPS, PRAISE, cycler, shuffle, vibrate } from "@/shared/lib";
import {
  Button,
  Dots,
  IconBall,
  IconBell,
  IconCheck,
  IconDiamond,
  IconMoon,
  IconReplay,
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
const PLACE_NOTES = [72, 74, 76, 77, 79, 81, 83, 84]; // гамма: слово «звучит» по мере сборки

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

interface Tile {
  id: number;
  letter: string;
  sym: Sym;
}
interface RoundDef {
  word: string;
  hint: string;
}
interface Round extends RoundDef {
  tiles: Tile[];
}

const KIDS: RoundDef[] = [
  {
    word: "ЁЛКА",
    hint: "Слово начинается на Ё и заканчивается на А. Что мы наряжаем на праздник?",
  },
  {
    word: "ЗИМА",
    hint: "Начинается с З, заканчивается на А. Время года, когда мы лепим снеговика!",
  },
];
const ADULT: RoundDef[] = [
  {
    word: "СНЕЖИНКА",
    hint: "Первая буква — С, последняя — А, буква Н встречается дважды. Она тихо падает с неба.",
  },
  {
    word: "ПОДАРОК",
    hint: "Первая — П, последняя — К, буква О — дважды. Его находят под ёлкой!",
  },
  {
    word: "КУРАНТЫ",
    hint: "Первая — К, последняя — Ы. Они бьют двенадцать раз в новогоднюю ночь!",
  },
];

/** Перемешиваем так, чтобы ни одна буква не стояла на своём месте. */
function makeTiles(word: string): Tile[] {
  const letters = word.split("");
  const uniq = Array.from(new Set(letters));
  const tiles: Tile[] = letters.map((letter, i) => ({
    id: i,
    letter,
    sym: SYMBOLS[uniq.indexOf(letter) % SYMBOLS.length],
  }));
  const matches = (arr: Tile[]) =>
    arr.reduce((s, t, i) => s + (t.letter === letters[i] ? 1 : 0), 0);
  let best = shuffle(tiles);
  let bestM = matches(best);
  for (let k = 0; k < 90 && bestM > 0; k++) {
    const t = shuffle(tiles);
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
    () => base.map((r) => ({ ...r, tiles: makeTiles(r.word) })),
    [base],
  );

  const [round, setRound] = useState(0);
  const [placed, setPlaced] = useState<Array<number | null>>(() =>
    Array(rounds[0].word.length).fill(null),
  );
  const [locked, setLocked] = useState<boolean[]>(() =>
    Array(rounds[0].word.length).fill(false),
  );
  const [solved, setSolved] = useState(false);
  const [wrongFlash, setWrongFlash] = useState(false);
  const mistakes = useRef(0);
  const timers = useRef<number[]>([]);
  const checkTimer = useRef<number | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const praise = useMemo(() => cycler(PRAISE), []);
  const oops = useMemo(() => cycler(OOPS), []);

  const r = rounds[round];
  const word = r.word;
  const N = word.length;
  const tileById = (id: number) => r.tiles.find((t) => t.id === id)!;
  const pool = r.tiles.filter((t) => !placed.includes(t.id));
  const placedCount = placed.filter((v) => v !== null).length;
  const lockedCount = locked.filter(Boolean).length;
  const full = placedCount === N;

  const clearCheck = () => {
    if (checkTimer.current !== null) {
      clearTimeout(checkTimer.current);
      checkTimer.current = null;
    }
  };

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      clearCheck();
    },
    [],
  );

  const focusPoolFirst = () =>
    requestAnimationFrame(() => {
      rootRef.current
        ?.querySelector<HTMLElement>("[data-nav-initial]")
        ?.focus({ preventScroll: true });
    });
  const focusTile = (id: number) =>
    requestAnimationFrame(() => {
      rootRef.current
        ?.querySelector<HTMLElement>(`[data-tile="${id}"]`)
        ?.focus({ preventScroll: true });
    });

  useEffect(() => {
    focusPoolFirst();
  }, [round]);

  const goRound = (i: number) => {
    clearCheck();
    setRound(i);
    setPlaced(Array(rounds[i].word.length).fill(null));
    setLocked(Array(rounds[i].word.length).fill(false));
    setSolved(false);
    setWrongFlash(false);
    say("Новое слово! Вьюговей снова перепутал все буквы.", "info");
  };

  const check = (arr: Array<number | null>) => {
    checkTimer.current = null;
    const ok = arr.every(
      (id, i) => id !== null && tileById(id).letter === word[i],
    );
    if (ok) {
      setSolved(true);
      audio.sfx.correct();
      say(`${praise()} Слово «${word}» собрано!`, "happy");
      timers.current.push(
        window.setTimeout(() => {
          if (round + 1 >= rounds.length) onComplete(mistakes.current);
          else goRound(round + 1);
        }, 1900),
      );
      return;
    }
    mistakes.current++;
    audio.sfx.wrong();
    vibrate(60);
    setWrongFlash(true);
    timers.current.push(window.setTimeout(() => setWrongFlash(false), 600));
    const correctCount = arr.filter(
      (id, i) => id !== null && tileById(id).letter === word[i],
    ).length;
    if (kids) {
      // Верные буквы остаются и закрепляются, остальные возвращаются
      const nextLocked = arr.map(
        (id, i) => id !== null && tileById(id).letter === word[i],
      );
      setLocked(nextLocked);
      setPlaced(arr.map((id, i) => (nextLocked[i] ? id : null)));
      say(
        correctCount > 0
          ? `Верные буквы остались на местах (${correctCount} из ${N}) — исправь остальные!`
          : oops(),
        "oops",
      );
      focusPoolFirst();
    } else {
      say(
        `${oops()} На своих местах: ${correctCount} из ${N}. Нажимай на буквы в слове, чтобы вернуть их и переставить.`,
        "oops",
      );
    }
  };

  const place = (tileId: number) => {
    if (solved || placed.includes(tileId)) return;
    const i = placed.indexOf(null);
    if (i === -1) return;
    const next = placed.slice();
    next[i] = tileId;
    setPlaced(next);
    audio.bell(PLACE_NOTES[i % PLACE_NOTES.length]);
    if (next.every((v) => v !== null)) {
      clearCheck();
      checkTimer.current = window.setTimeout(() => check(next), 550);
    } else {
      focusPoolFirst();
    }
  };

  const returnSlot = (i: number) => {
    if (solved || locked[i]) return;
    const id = placed[i];
    if (id === null) return;
    clearCheck();
    const next = placed.slice();
    next[i] = null;
    setPlaced(next);
    audio.sfx.click();
    focusTile(id);
  };

  const reset = () => {
    if (solved) return;
    clearCheck();
    setPlaced(placed.map((id, i) => (locked[i] ? id : null)));
    audio.sfx.whoosh();
    focusPoolFirst();
  };

  useEffect(() => {
    if (hintTick > 0) {
      clearCheck();
      if (!locked[0]) {
        const nextPlaced = placed.slice();
        const nextLocked = locked.slice();
        let cand: number | null =
          nextPlaced[0] !== null && tileById(nextPlaced[0]).letter === word[0]
            ? nextPlaced[0]
            : null;
        if (cand === null) {
          const poolT = r.tiles.find(
            (t) => t.letter === word[0] && !nextPlaced.includes(t.id),
          );
          if (poolT) cand = poolT.id;
          else {
            const idx = nextPlaced.findIndex(
              (id, i) =>
                id !== null &&
                !nextLocked[i] &&
                tileById(id).letter === word[0],
            );
            if (idx >= 0) {
              cand = nextPlaced[idx];
              nextPlaced[idx] = null;
            }
          }
        }
        if (cand !== null) {
          nextPlaced[0] = cand;
          nextLocked[0] = true;
          setPlaced(nextPlaced);
          setLocked(nextLocked);
          audio.bell(PLACE_NOTES[0]);
          if (nextPlaced.every((v) => v !== null)) {
            checkTimer.current = window.setTimeout(
              () => check(nextPlaced),
              550,
            );
          }
        }
      }
      say(r.hint, "think");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintTick]);

  return (
    <div className="task task-cipher" ref={rootRef}>
      <div className="task-box">
        <Dots total={rounds.length} current={round} />
        <p className="task-ask">
          Расставь буквы по местам — собери слово Деда Мороза
        </p>

        <div
          className={`c-slots ${wrongFlash ? "shake" : ""}`}
          aria-label={`Слово из ${N} букв`}
        >
          {placed.map((id, i) => {
            const t = id !== null ? tileById(id) : null;
            const interactive = !!t && !locked[i] && !solved;
            return (
              <button
                key={i}
                data-nav=""
                {...(interactive ? {} : { "data-dead": "" })}
                className={`c-slot ${t ? "filled" : ""} ${locked[i] && !solved ? "locked" : ""} ${solved ? "win" : ""}`}
                style={solved ? { animationDelay: `${i * 80}ms` } : undefined}
                aria-label={
                  t
                    ? `Позиция ${i + 1}: буква ${t.letter}${locked[i] ? ", закреплена" : ". Нажми, чтобы вернуть"}`
                    : `Позиция ${i + 1}: пусто`
                }
                onClick={() => returnSlot(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse" && interactive)
                    e.currentTarget.focus({ preventScroll: true });
                }}
              >
                <span className="c-num">{i + 1}</span>
                {t && (
                  <b className="c-letter" key={t.id}>
                    {t.letter}
                  </b>
                )}
                {t && (
                  <span className="c-sym">
                    <SymbolIcon sym={t.sym} />
                  </span>
                )}
                {locked[i] && !solved && (
                  <span className="c-lock">
                    <IconCheck />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="c-tip">
          {solved
            ? `Слово собрано: «${word}»!`
            : full
              ? "Все буквы на местах — проверяем…"
              : "Нажимай на буквы снизу — они встанут в слово по порядку. Нажми на букву в слове, чтобы вернуть её."}
        </p>

        <div className="c-pool">
          {pool.map((t, i) => (
            <Button
              key={`${round}-${t.id}`}
              initial={i === 0}
              className="c-tile"
              {...{ "data-tile": t.id }}
              {...(solved ? { "data-dead": "" } : {})}
              aria-label={`Буква ${t.letter}`}
              onClick={() => place(t.id)}
            >
              <b className="c-letter">{t.letter}</b>
              <span className="c-sym">
                <SymbolIcon sym={t.sym} />
              </span>
            </Button>
          ))}
          {pool.length === 0 && !solved && (
            <span className="c-pool-empty">Все буквы в слове — проверяем…</span>
          )}
        </div>

        <div className="c-controls">
          <Button
            variant="ice"
            {...(solved || placedCount <= lockedCount
              ? { "data-dead": "", disabled: true }
              : {})}
            onClick={reset}
          >
            <IconReplay /> Вернуть все буквы
          </Button>
          <span className="c-status">
            Собрано:{" "}
            <b>
              {placedCount}/{N}
            </b>
            {lockedCount > 0 && (
              <>
                {" "}
                · закреплено: <b>{lockedCount}</b>
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
