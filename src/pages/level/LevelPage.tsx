import {
  ComponentType,
  CSSProperties,
  useEffect,
  useRef,
  useState,
} from "react";
import { LEVELS, LevelIcon, starsFor, useGame } from "@/entities/game";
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
import { LevelKind } from "@/entities/game";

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
      <div className="lvl-task scroll">
        <Task
          difficulty={state.difficulty}
          hintTick={hintTick}
          say={say}
          onComplete={onComplete}
        />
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
