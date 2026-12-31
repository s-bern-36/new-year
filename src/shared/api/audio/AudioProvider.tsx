import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useMemo,
} from "react";
import { engine, PlayOpts } from "./engine";
import { MelodyNote } from "@/shared/lib/music";

interface AudioApi {
  unlock: () => void;
  playMelody: (
    notes: MelodyNote[],
    opts?: PlayOpts,
  ) => { durationMs: number; stop: () => void };
  stopMelody: () => void;
  bell: (midi: number) => void;
  sfx: {
    click: () => void;
    correct: () => void;
    wrong: () => void;
    star: () => void;
    fanfare: () => void;
    sleigh: () => void;
    whoosh: () => void;
    pop: () => void;
    chime: () => void;
  };
}

const Ctx = createContext<AudioApi | null>(null);

export function AudioProvider({
  muted,
  ready,
  children,
}: {
  muted: boolean;
  ready: boolean;
  children: ReactNode;
}) {
  useEffect(() => {
    engine.setMuted(muted);
  }, [muted]);

  useEffect(() => {
    if (ready && !muted) engine.startAmbience();
    else engine.stopAmbience();
  }, [ready, muted]);

  useEffect(() => {
    const h = () => {
      if (document.hidden) engine.suspend();
      else engine.resume();
    };
    document.addEventListener("visibilitychange", h);
    return () => document.removeEventListener("visibilitychange", h);
  }, []);

  const api = useMemo<AudioApi>(
    () => ({
      unlock: () => engine.unlock(),
      playMelody: (notes, opts) => engine.playMelody(notes, opts),
      stopMelody: () => engine.stopMelody(),
      bell: (m) => engine.playBell(m),
      sfx: {
        click: () => engine.click(),
        correct: () => engine.correct(),
        wrong: () => engine.wrong(),
        star: () => engine.star(),
        fanfare: () => engine.fanfare(),
        sleigh: () => engine.sleigh(),
        whoosh: () => engine.whoosh(),
        pop: () => engine.pop(),
        chime: () => engine.chime(),
      },
    }),
    [],
  );

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useAudio(): AudioApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("AudioProvider missing");
  return ctx;
}
