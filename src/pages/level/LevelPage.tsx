import {
  ComponentType,
  CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  LEVELS,
  LevelIcon,
  LevelKind,
  starsFor,
  useGame,
} from "@/entities/game";
import { useAudio } from "@/shared/api/audio";
import { useNavFocus } from "@/shared/lib";
import { Button, IconBack, IconSnow } from "@/shared/ui";
import { Guide, LevelComplete } from "@/widgets";
import {
  BellsTask,
  ChestsTask,
  ChimesTask,
  CipherTask,
  GuideMood,
  MelodyTask,
  PatternTask,
  TaskProps,
} from "@/features/tasks";

const TASKS: Record<LevelKind, ComponentType<TaskProps>> = {
  pattern: PatternTask,
  bells: BellsTask,
  cipher: CipherTask,
  melody: MelodyTask,
  chests: ChestsTask,
  chimes: ChimesTask,
};

export function LevelPage() {
  const { state, dispatch } = useGame();
  const audio = useAudio();
  const level = LEVELS[state.levelIndex];
  const Task = TASKS[level.id];
  const [guide, setGuide] = useState<{ text: string; mood: GuideMood }>({
    text: level.intro,
    mood: "info",
  });
  const [hintTick, setHintTick] = useState(0);
  const [done, setDone] = useState<{ stars: number; mistakes: number } | null>(
    null,
  );
  const startRef = useRef(Date.now());
  const isLast = state.levelIndex === LEVELS.length - 1;

  const scrollRef = useRef<HTMLDivElement>(null);
  const [cue, setCue] = useState(false);

  const updateCue = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCue(el.scrollHeight - el.clientHeight - el.scrollTop > 24);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    updateCue();
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateCue)
        : null;
    ro?.observe(el);
    if (el.firstElementChild) ro?.observe(el.firstElementChild);
    window.addEventListener("resize", updateCue);
    const t = window.setTimeout(updateCue, 450); // после entrance-анимаций
    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", updateCue);
      clearTimeout(t);
    };
  }, [updateCue]);

  const scrollDown = () => {
    const el = scrollRef.current;
    if (!el) return;
    audio.sfx.click();
    el.scrollBy({ top: el.clientHeight * 0.8, behavior: "smooth" });
    window.setTimeout(() => {
      updateCue();
      const r = el.getBoundingClientRect();
      const items = Array.from(el.querySelectorAll<HTMLElement>("[data-nav]"));
      const vis = items.find((i) => {
        const b = i.getBoundingClientRect();
        return (
          b.top >= r.top &&
          b.bottom <= r.bottom &&
          !i.hasAttribute("data-dead") &&
          !i.hasAttribute("disabled")
        );
      });
      vis?.focus({ preventScroll: true });
    }, 450);
  };

  useNavFocus([done !== null]);
  useEffect(() => () => audio.stopMelody(), []);

  const say = (text: string, mood: GuideMood = "info") =>
    setGuide({ text, mood });

  const onComplete = (mistakes: number) => {
    const stars = starsFor(mistakes);
    dispatch({
      type: "COMPLETE_LEVEL",
      i: state.levelIndex,
      stars,
      mistakes,
      ms: Date.now() - startRef.current,
    });
    setDone({ stars, mistakes });
    audio.sfx.fanfare();
  };

  const useHint = () => {
    if (state.hintsLeft <= 0 || done) return;
    dispatch({ type: "USE_HINT" });
    setHintTick((t) => t + 1);
  };

  return (
    <div
      className="page lvl screen-enter"
      style={{ "--accent": level.color } as CSSProperties}
    >
      <div className="lvl-head">
        <Button size="sm" onClick={() => dispatch({ type: "NAV_MAP" })}>
          <IconBack /> Карта
        </Button>
        <div className="lvl-title">
          <span className="lvl-icon">
            <LevelIcon kind={level.id} />
          </span>
          <div className="lvl-meta">
            <h1>{level.title}</h1>
            <p>
              {level.place} · Испытание {state.levelIndex + 1}/6 ·{" "}
              {level.kindLabel}
            </p>
          </div>
        </div>
        <Button
          size="sm"
          variant="ice"
          className="hint-btn"
          disabled={state.hintsLeft <= 0 || !!done}
          title={
            state.hintsLeft > 0 ? "Снежинка-подсказка" : "Подсказки закончились"
          }
          onClick={useHint}
        >
          <IconSnow /> <span>Подсказка</span>{" "}
          <b className="hint-count">{state.hintsLeft}</b>
        </Button>
      </div>

      <div className={`lvl-body ${cue && !done ? "has-cue" : ""}`}>
        <div
          className="lvl-task scroll"
          ref={scrollRef}
          onScroll={updateCue}
          onClickCapture={() => requestAnimationFrame(updateCue)}
        >
          <Task
            difficulty={state.difficulty}
            hintTick={hintTick}
            say={say}
            onComplete={onComplete}
          />
        </div>
        {cue && !done && (
          <Button
            size="sm"
            variant="ice"
            className="scroll-cue"
            onClick={scrollDown}
            aria-label="Прокрутить вниз — ниже есть ещё"
          >
            Ниже есть ещё <IconBack className="cue-ico" />
          </Button>
        )}
      </div>

      <Guide text={guide.text} mood={guide.mood} />

      {done && (
        <LevelComplete
          levelIndex={state.levelIndex}
          stars={done.stars}
          mistakes={done.mistakes}
          isLast={isLast}
          onNext={() => dispatch({ type: isLast ? "NAV_FINALE" : "NAV_MAP" })}
          onReplay={() => dispatch({ type: "RESTART_LEVEL" })}
        />
      )}
    </div>
  );
}
