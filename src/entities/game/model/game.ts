import { loadJSON, saveJSON } from "@/shared/lib/storage";
import { LEVELS } from "./levels";
import { Difficulty, GameAction, GameState } from "./types";

const SAVE_KEY = "ny-quest-save-v1";
const N = LEVELS.length;

interface SaveData {
  v: number;
  difficulty: Difficulty;
  completed: boolean[];
  stars: number[];
  hintsLeft: number;
  hintsUsed: number;
  mistakesTotal: number;
  playMs: number;
  soundOn: boolean;
}

export function nextLevelIndex(completed: boolean[]): number {
  const i = completed.findIndex((c) => !c);
  return i === -1 ? N - 1 : i;
}

export const allDone = (completed: boolean[]) => completed.every(Boolean);
export const starsTotal = (stars: number[]) => stars.reduce((a, b) => a + b, 0);
export const starsFor = (mistakes: number) =>
  mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1;

function fresh(): GameState {
  return {
    screen: "start",
    difficulty: "kids",
    levelIndex: 0,
    attempt: 0,
    completed: Array(N).fill(false),
    stars: Array(N).fill(0),
    hintsLeft: 3,
    hintsUsed: 0,
    mistakesTotal: 0,
    playMs: 0,
    soundOn: true,
    paused: false,
    showHelp: false,
  };
}

export function initState(): GameState {
  const base = fresh();
  const s = loadJSON<SaveData>(SAVE_KEY);
  if (
    !s ||
    s.v !== 1 ||
    !Array.isArray(s.completed) ||
    s.completed.length !== N
  )
    return base;
  return {
    ...base,
    difficulty: s.difficulty === "adult" ? "adult" : "kids",
    completed: s.completed.map(Boolean),
    stars:
      Array.isArray(s.stars) && s.stars.length === N
        ? s.stars.map((v) => Math.max(0, Math.min(3, v | 0)))
        : base.stars,
    hintsLeft: Math.max(0, Math.min(3, s.hintsLeft | 0)),
    hintsUsed: Math.max(0, s.hintsUsed | 0),
    mistakesTotal: Math.max(0, s.mistakesTotal | 0),
    playMs: Math.max(0, s.playMs | 0),
    soundOn: s.soundOn !== false,
    levelIndex: nextLevelIndex(s.completed),
  };
}

export function persist(state: GameState) {
  const data: SaveData = {
    v: 1,
    difficulty: state.difficulty,
    completed: state.completed,
    stars: state.stars,
    hintsLeft: state.hintsLeft,
    hintsUsed: state.hintsUsed,
    mistakesTotal: state.mistakesTotal,
    playMs: state.playMs,
    soundOn: state.soundOn,
  };
  saveJSON(SAVE_KEY, data);
}

export function reducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SET_DIFFICULTY":
      return { ...state, difficulty: action.d };
    case "START_QUEST":
      return {
        ...fresh(),
        difficulty: state.difficulty,
        soundOn: state.soundOn,
        screen: "map",
      };
    case "CONTINUE":
      return {
        ...state,
        paused: false,
        showHelp: false,
        levelIndex: nextLevelIndex(state.completed),
        screen: allDone(state.completed) ? "finale" : "map",
      };
    case "OPEN_LEVEL": {
      const next = nextLevelIndex(state.completed);
      if (action.i > next && !state.completed[action.i]) return state;
      return {
        ...state,
        screen: "level",
        levelIndex: action.i,
        attempt: 0,
        paused: false,
        showHelp: false,
      };
    }
    case "COMPLETE_LEVEL": {
      const completed = state.completed.slice();
      const stars = state.stars.slice();
      completed[action.i] = true;
      stars[action.i] = Math.max(stars[action.i], action.stars);
      return {
        ...state,
        completed,
        stars,
        mistakesTotal: state.mistakesTotal + action.mistakes,
        playMs: state.playMs + action.ms,
      };
    }
    case "RESTART_LEVEL":
      return {
        ...state,
        attempt: state.attempt + 1,
        paused: false,
        showHelp: false,
      };
    case "NAV_MAP":
      return {
        ...state,
        screen: "map",
        levelIndex: nextLevelIndex(state.completed),
        paused: false,
        showHelp: false,
      };
    case "NAV_FINALE":
      return { ...state, screen: "finale", paused: false, showHelp: false };
    case "NAV_START":
      return { ...state, screen: "start", paused: false, showHelp: false };
    case "USE_HINT":
      if (state.hintsLeft <= 0) return state;
      return {
        ...state,
        hintsLeft: state.hintsLeft - 1,
        hintsUsed: state.hintsUsed + 1,
      };
    case "TOGGLE_SOUND":
      return { ...state, soundOn: !state.soundOn };
    case "SET_PAUSED":
      return { ...state, paused: action.v };
    case "SET_HELP":
      return { ...state, showHelp: action.v };
    default:
      return state;
  }
}
