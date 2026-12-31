import {
  LEVELS,
  LevelIcon,
  allDone,
  nextLevelIndex,
  useGame,
} from "@/entities/game";
import { useNavFocus } from "@/shared/lib";
import {
  Button,
  IconCheck,
  IconLock,
  IconNote,
  IconPlay,
  StarsRow,
} from "@/shared/ui";
import { CSSProperties } from "react";

export function MapPage() {
  const { state, dispatch } = useGame();
  useNavFocus([]);
  const next = nextLevelIndex(state.completed);
  const finished = allDone(state.completed);
  const done = state.completed.filter(Boolean).length;

  return (
    <div className="page map screen-enter">
      <div className="map-head">
        <h1>Карта королевства</h1>
        <p>Собери все 6 нот, чтобы куранты снова пробили двенадцать</p>
        <div className="map-notes" aria-label={`Ноты: ${done} из 6`}>
          {LEVELS.map((l, i) => (
            <span
              key={l.id}
              className={`mn-slot ${state.completed[i] ? "got" : ""}`}
              style={{ color: state.completed[i] ? l.color : undefined }}
              title={l.title}
            >
              <IconNote />
            </span>
          ))}
        </div>
      </div>
      <div className="map-scroll scroll">
        <div className="map-grid">
          <svg
            className="map-path"
            viewBox="0 0 1200 120"
            preserveAspectRatio="none"
            aria-hidden
          >
            <path
              d="M40,70 C240,10 380,120 600,66 C820,14 980,116 1160,64"
              stroke="rgba(150,175,255,.35)"
              strokeWidth="3"
              strokeDasharray="7 9"
              fill="none"
            />
          </svg>
          {LEVELS.map((l, i) => {
            const isDone = state.completed[i];
            const locked = i > next && !isDone;
            const current = i === next && !finished;
            return (
              <Button
                key={l.id}
                className={`node ${isDone ? "done" : ""} ${current ? "current" : ""} ${locked ? "locked" : ""}`}
                style={{ "--accent": l.color } as CSSProperties}
                disabled={locked}
                aria-label={`${l.title}${isDone ? ", пройдено" : locked ? ", закрыто" : ""}`}
                onClick={() => dispatch({ type: "OPEN_LEVEL", i })}
              >
                <span className="node-num">{i + 1}</span>
                <span className="node-icon">
                  <LevelIcon kind={l.id} />
                </span>
                <b className="node-name">{l.title}</b>
                <i className="node-place">{l.place}</i>
                <StarsRow value={state.stars[i]} />
                <span className="node-kind">{l.kindLabel}</span>
                {isDone && (
                  <span className="node-check">
                    <IconCheck />
                  </span>
                )}
                {locked && (
                  <span className="node-lock">
                    <IconLock />
                  </span>
                )}
              </Button>
            );
          })}
        </div>
      </div>
      <div className="map-cta">
        <Button
          variant="primary"
          size="lg"
          initial
          onClick={() =>
            finished
              ? dispatch({ type: "NAV_FINALE" })
              : dispatch({ type: "OPEN_LEVEL", i: next })
          }
        >
          <IconPlay />{" "}
          {finished ? "Встретить Новый год!" : `Играть: ${LEVELS[next].title}`}
        </Button>
      </div>
    </div>
  );
}
