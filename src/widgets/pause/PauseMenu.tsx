import { useEffect, useState } from "react";
import { useGame } from "@/entities/game";
import { useNavFocus } from "@/shared/lib";
import {
  Button,
  IconBack,
  IconExpand,
  IconHelp,
  IconHome,
  IconPlay,
  IconReplay,
  IconSoundOff,
  IconSoundOn,
  Modal,
} from "@/shared/ui";

export function PauseMenu() {
  const { state, dispatch } = useGame();
  const [fs, setFs] = useState(false);
  const close = () => dispatch({ type: "SET_PAUSED", v: false });
  useNavFocus([]);

  useEffect(() => {
    const h = () => setFs(!!document.fullscreenElement);
    h();
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);

  const toggleFs = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else
      document.documentElement
        .requestFullscreen({ navigationUI: "hide" })
        .catch(() => {});
  };

  return (
    <Modal label="Пауза" onClose={close}>
      <div className="pause">
        <h2>Пауза</h2>
        <div className="pause-list">
          <Button variant="primary" initial onClick={close}>
            <IconPlay /> Продолжить
          </Button>
          <Button onClick={() => dispatch({ type: "TOGGLE_SOUND" })}>
            {state.soundOn ? <IconSoundOn /> : <IconSoundOff />} Звук:{" "}
            {state.soundOn ? "включён" : "выключен"}
          </Button>
          <Button onClick={toggleFs}>
            <IconExpand /> Полный экран: {fs ? "выйти" : "включить"}
          </Button>
          <Button onClick={() => dispatch({ type: "SET_HELP", v: true })}>
            <IconHelp /> Как играть
          </Button>
          {state.screen === "level" && (
            <>
              <Button onClick={() => dispatch({ type: "RESTART_LEVEL" })}>
                <IconReplay /> Начать испытание заново
              </Button>
              <Button onClick={() => dispatch({ type: "NAV_MAP" })}>
                <IconBack /> К карте
              </Button>
            </>
          )}
          {state.screen !== "start" && (
            <Button
              variant="danger"
              onClick={() => dispatch({ type: "NAV_START" })}
            >
              <IconHome /> На главную
            </Button>
          )}
        </div>
        <p className="pause-tip">Прогресс сохраняется автоматически ❄</p>
      </div>
    </Modal>
  );
}
