import { useEffect, useState } from "react";
import { GameProvider, useGame } from "@/entities/game";
import { AudioProvider, engine } from "@/shared/api/audio";
import { NavProvider } from "@/shared/lib";
import { ErrorBoundary } from "@/shared/ui";
import { FinalePage, LevelPage, MapPage, StartPage } from "@/pages";
import { HelpModal, Hud, PauseMenu, Scene } from "@/widgets";

function AppShell() {
  const { state, dispatch } = useGame();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unlock = () => {
      engine.unlock();
      setReady(true);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && t.closest && t.closest("[data-nav]")) engine.click();
    };
    window.addEventListener("click", h);
    return () => window.removeEventListener("click", h);
  }, []);

  useEffect(() => {
    const h = () => {
      if (state.showHelp) dispatch({ type: "SET_HELP", v: false });
      else if (state.paused) dispatch({ type: "SET_PAUSED", v: false });
      else if (state.screen !== "start")
        dispatch({ type: "SET_PAUSED", v: true });
    };
    window.addEventListener("app-back", h);
    return () => window.removeEventListener("app-back", h);
  }, [state.screen, state.paused, state.showHelp, dispatch]);

  return (
    <AudioProvider muted={!state.soundOn} ready={ready}>
      <NavProvider onMove={() => engine.navTick()}>
        <Scene />
        <div className="app">
          <Hud />
          <main className="stage">
            {state.screen === "start" && <StartPage key="start" />}
            {state.screen === "map" && <MapPage key="map" />}
            {state.screen === "level" && (
              <LevelPage key={`lvl-${state.levelIndex}-${state.attempt}`} />
            )}
            {state.screen === "finale" && <FinalePage key="finale" />}
          </main>
          <div className="legend" aria-hidden>
            <span className="legend-kbd">← ↑ ↓ →</span> выбор
            <span className="legend-sep">·</span>
            <span className="legend-kbd">OK / Enter</span> действие
            <span className="legend-sep">·</span>
            <span className="legend-kbd">Esc</span> меню
          </div>
        </div>
        {state.paused && <PauseMenu />}
        {state.showHelp && <HelpModal />}
      </NavProvider>
    </AudioProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <GameProvider>
        <AppShell />
      </GameProvider>
    </ErrorBoundary>
  );
}
