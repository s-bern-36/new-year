export type Screen = "start" | "map" | "level" | "finale";
export type Difficulty = "kids" | "adult";
export type LevelKind =
  | "pattern"
  | "bells"
  | "cipher"
  | "melody"
  | "chests"
  | "chimes";

export interface GameState {
  screen: Screen;
  difficulty: Difficulty;
  levelIndex: number;
  attempt: number;
  completed: boolean[];
  stars: number[];
  hintsLeft: number;
  hintsUsed: number;
  mistakesTotal: number;
  playMs: number;
  soundOn: boolean;
  paused: boolean;
  showHelp: boolean;
}

export type GameAction =
  | { type: "SET_DIFFICULTY"; d: Difficulty }
  | { type: "START_QUEST" }
  | { type: "CONTINUE" }
  | { type: "OPEN_LEVEL"; i: number }
  | {
      type: "COMPLETE_LEVEL";
      i: number;
      stars: number;
      mistakes: number;
      ms: number;
    }
  | { type: "RESTART_LEVEL" }
  | { type: "NAV_MAP" }
  | { type: "NAV_FINALE" }
  | { type: "NAV_START" }
  | { type: "USE_HINT" }
  | { type: "TOGGLE_SOUND" }
  | { type: "SET_PAUSED"; v: boolean }
  | { type: "SET_HELP"; v: boolean };
