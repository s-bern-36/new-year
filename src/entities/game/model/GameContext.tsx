import {
  Dispatch,
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";
import { initState, persist, reducer } from "./game";
import { GameAction, GameState } from "./types";

interface GameCtxValue {
  state: GameState;
  dispatch: Dispatch<GameAction>;
}
const GameCtx = createContext<GameCtxValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initState);

  useEffect(() => {
    persist(state);
  }, [
    state.completed,
    state.stars,
    state.hintsLeft,
    state.hintsUsed,
    state.mistakesTotal,
    state.playMs,
    state.soundOn,
    state.difficulty,
  ]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>;
}

export function useGame(): GameCtxValue {
  const ctx = useContext(GameCtx);
  if (!ctx) throw new Error("GameProvider missing");
  return ctx;
}
