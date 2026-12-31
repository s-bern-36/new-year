import { useEffect, useMemo, useRef, useState } from "react";
import { useAudio } from "@/shared/api/audio";
import { CHIMES_FRAGMENT, CHIMES_TARGET, SOLFEGE, shuffle } from "@/shared/lib";
import { Button, IconCheck, IconNote, IconPlay } from "@/shared/ui";
import { TaskProps } from "../model/types";

function shuffledTiles(): number[] {
  for (let k = 0; k < 60; k++) {
    const t = shuffle(CHIMES_TARGET);
    const inPlace = t.filter((m, i) => m === CHIMES_TARGET[i]).length;
    if (inPlace <= 2) return t;
  }
  return shuffle(CHIMES_TARGET);
}

export function ChimesTask({
  difficulty,
  hintTick,
  say,
  onComplete,
}: TaskProps) {
  const audio = useAudio();
  const [tiles, setTiles] = useState<number[]>(() => shuffledTiles());
  const [sel, setSel] = useState<number | null>(null);
  const [ghost, setGhost] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [solved, setSolved] = useState(false);
  const [swaps, setSwaps] = useState(0);
  const [hint, setHint] = useState(false);
  const mistakes = useRef(0);
  const timers = useRef<number[]>([]);
  const kids = difficulty === "kids";
  const inPlace = useMemo(
    () => tiles.filter((m, i) => m === CHIMES_TARGET[i]).length,
    [tiles],
  );

  useEffect(
    () => () => {
      timers.current.forEach(clearTimeout);
      audio.stopMelody();
    },
    [],
  );

  const listen = () => {
    if (playing || solved) return;
    setPlaying(true);
    say("Слушай фрагмент мелодии курантов…", "info");
    audio.playMelody(CHIMES_FRAGMENT, {
      bpm: 132,
      instrument: "bell",
      volume: 0.25,
      onStep: (i) => setGhost(i),
      onEnd: () => {
        setPlaying(false);
        say("Теперь расставь ноты в этом порядке!", "happy");
      },
    });
  };

  useEffect(() => {
    timers.current.push(window.setTimeout(listen, 800));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (hintTick > 0) {
      setHint(true);
      say(
        "Подсказка: мелодия начинается с нот Ми, Соль, До… Первая нота — самая « middot»? Нет: слушай высоту!",
        "think",
      );
      say(
        "Подсказка: начало мелодии — Ми, Соль, До. Две первые ноты уже открыты!",
        "think",
      );
      listen();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hintTick]);

  const press = (i: number) => {
    if (solved || playing) return;
    audio.bell(tiles[i]);
    if (sel === null) {
      setSel(i);
      return;
    }
    if (sel === i) {
      setSel(null);
      return;
    }
    const next = tiles.slice();
    [next[sel], next[i]] = [next[i], next[sel]];
    setTiles(next);
    setSel(null);
    setSwaps((s) => s + 1);
    audio.sfx.whoosh();
  };

  const check = () => {
    if (solved || playing) return;
    if (inPlace === 8) {
      setSolved(true);
      audio.stopMelody();
      setPlaying(false);
      say("Мелодия собрана! Куранты оживают!", "happy");
      audio.playMelody(CHIMES_FRAGMENT, {
        bpm: 140,
        instrument: "bell",
        volume: 0.25,
        onStep: (i) => setGhost(i),
        onEnd: () => {
          timers.current.push(
            window.setTimeout(() => onComplete(mistakes.current), 500),
          );
        },
      });
    } else {
      mistakes.current++;
      audio.sfx.wrong();
      say(
        `На своих местах: ${inPlace} из 8. Послушай мелодию и подумай ещё!`,
        "oops",
      );
    }
  };

  return (
    <div className="task task-chimes">
      <div className="task-box">
        <p className="task-ask">
          Собери фрагмент мелодии: выбери две ноты — и они поменяются местами
        </p>
        <div className="cm-ghost" aria-label="Фрагмент мелодии">
          {CHIMES_TARGET.map((m, i) => (
            <div
              key={i}
              className={`cm-gslot ${ghost === i ? "active" : ""} ${solved ? "solved" : ""}`}
            >
              <span className="cm-gnum">{i + 1}</span>
              {hint && i < 2 ? (
                <b>{SOLFEGE[m]}</b>
              ) : solved ? (
                <b>{SOLFEGE[m]}</b>
              ) : (
                <span>♪</span>
              )}
            </div>
          ))}
        </div>
        <div className="cm-grid">
          {tiles.map((m, i) => (
            <Button
              key={i}
              initial={i === 0}
              className={`cm-tile ${sel === i ? "sel" : ""} ${solved ? "hit" : ""}`}
              {...(solved || playing ? { "data-dead": "" } : {})}
              aria-label={`Позиция ${i + 1}: нота ${SOLFEGE[m]}`}
              onClick={() => press(i)}
            >
              <span className="cm-num">{i + 1}</span>
              <IconNote className="cm-note" />
              <b className="cm-name">{SOLFEGE[m]}</b>
              {kids && m === CHIMES_TARGET[i] && !solved && (
                <span className="cm-badge">
                  <IconCheck />
                </span>
              )}
            </Button>
          ))}
        </div>
        <div className="cm-controls">
          <Button
            variant="ice"
            {...(playing || solved ? { "data-dead": "", disabled: true } : {})}
            onClick={listen}
          >
            <IconPlay /> Слушать мелодию
          </Button>
          <Button
            variant="primary"
            {...(solved || playing ? { "data-dead": "", disabled: true } : {})}
            onClick={check}
          >
            <IconCheck /> Проверить
          </Button>
          <span className="cm-count">
            Перестановки: <b>{swaps}</b>
            {!kids && (
              <>
                {" "}
                · На месте: <b>{inPlace}/8</b>
              </>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
