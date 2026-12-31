import { Difficulty } from "@/entities/game";

export type GuideMood = "info" | "happy" | "oops" | "think";

export interface TaskProps {
  difficulty: Difficulty;
  hintTick: number;
  say: (text: string, mood?: GuideMood) => void;
  onComplete: (mistakes: number) => void;
}
