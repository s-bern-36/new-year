import { LEVELS, starsTotal, useGame } from "@/entities/game";
import {
  Button,
  IconMenu,
  IconNote,
  IconSnow,
  IconSoundOff,
  IconSoundOn,
  IconStar,
} from "@/shared/ui";

export function Hud() {
  const { state, dispatch } = useGame();
  const inGame = state.screen !== "start";
  const total = starsTotal(state.stars);

  return (
    <header className="hud">
      <div className="hud-logo">
        <IconSnow className="hud-flake" />
        <span>Спасти Новый год</span>
      </div>
      {inGame && (
        <div
          className="hud-notes"
          title="Ноты курантов"
          aria-label={`Собрано нот: ${state.completed.filter(Boolean).length} из 6`}
        >
          {LEVELS.map((l, i) => (
            <span
              key={l.id}
              className={`hud-note ${state.completed[i] ? "got" : ""}`}
              style={{ color: state.completed[i] ? l.color : undefined }}
            >
              <IconNote />
            </span>
          ))}
        </div>
      )}
      <div className="hud-right">
        {inGame && (
          <span className="hud-chip" title="Звёзды">
            <IconStar className="gold" />
            <b>{total}</b>
            <i>/18</i>
          </span>
        )}
        <Button
          size="sm"
          className="icon-btn"
          aria-label={state.soundOn ? "Выключить звук" : "Включить звук"}
          aria-pressed={state.soundOn}
          onClick={() => dispatch({ type: "TOGGLE_SOUND" })}
        >
          {state.soundOn ? <IconSoundOn /> : <IconSoundOff />}
        </Button>
        <Button
          size="sm"
          className="icon-btn"
          aria-label="Меню"
          onClick={() => dispatch({ type: "SET_PAUSED", v: true })}
        >
          <IconMenu />
        </Button>
      </div>
    </header>
  );
}
