import { useEffect, useRef, useState } from "react";
import { starsTotal, useGame } from "@/entities/game";
import { useAudio } from "@/shared/api/audio";
import {
  MELODIES,
  formatMs,
  useNavFocus,
  useReducedMotion,
} from "@/shared/lib";
import {
  Button,
  IconClock,
  IconHome,
  IconPlay,
  IconReplay,
  IconSnow,
  IconSparkle,
  IconStar,
  Tree,
} from "@/shared/ui";
import { Fireworks, Guide } from "@/widgets";

function ClockArt({ midnight, strike }: { midnight: boolean; strike: number }) {
  return (
    <svg
      viewBox="0 0 200 230"
      className={`clock-art ${midnight ? "midnight" : ""}`}
      aria-hidden
    >
      <rect
        x="40"
        y="60"
        width="120"
        height="150"
        rx="8"
        fill="#16204a"
        stroke="rgba(150,175,255,.3)"
        strokeWidth="2"
      />
      <path d="M30,62 L100,18 L170,62 Z" fill="#e6394a" />
      <path
        d="M30,62 L100,18 L170,62"
        stroke="#f4f7ff"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
      />
      <circle
        cx="100"
        cy="120"
        r="46"
        fill="#f7f9ff"
        stroke="#f5a623"
        strokeWidth="6"
      />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <line
            key={i}
            x1={100 + Math.cos(a) * 38}
            y1={120 + Math.sin(a) * 38}
            x2={100 + Math.cos(a) * 42}
            y2={120 + Math.sin(a) * 42}
            stroke="#1b2340"
            strokeWidth="2.5"
          />
        );
      })}
      <line
        x1="100"
        y1="120"
        x2="100"
        y2="98"
        stroke="#1b2340"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <line
        className="clock-minute"
        x1="100"
        y1="120"
        x2="100"
        y2="86"
        stroke="#d92f45"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="100" cy="120" r="4.5" fill="#f5a623" />
      {strike > 0 && (
        <circle
          key={strike}
          className="clock-ripple"
          cx="100"
          cy="120"
          r="46"
          fill="none"
          stroke="#ffd166"
          strokeWidth="3"
        />
      )}
      <rect
        x="70"
        y="182"
        width="18"
        height="20"
        rx="3"
        fill="#ffc857"
        className="win w1"
      />
      <rect
        x="112"
        y="182"
        width="18"
        height="20"
        rx="3"
        fill="#ffc857"
        className="win w2"
      />
    </svg>
  );
}

export function FinalePage() {
  const { state, dispatch } = useGame();
  const audio = useAudio();
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<"count" | "party">("count");
  const [strike, setStrike] = useState(0);
  const timers = useRef<number[]>([]);
  const stars = starsTotal(state.stars);
  const rank =
    stars >= 16
      ? "Магистр Нового года"
      : stars >= 11
        ? "Хранитель курантов"
        : "Отважный помощник Деда Мороза";

  useNavFocus([phase]);

  const clearAll = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const party = () => {
    clearAll();
    audio.stopMelody();
    setPhase("party");
    audio.sfx.fanfare();
    timers.current.push(window.setTimeout(() => audio.sfx.sleigh(), 500));
    timers.current.push(
      window.setTimeout(() => {
        audio.playMelody(MELODIES.jingle.full, {
          bpm: 160,
          instrument: "bell",
          volume: 0.2,
        });
      }, 900),
    );
  };

  useEffect(() => {
    for (let i = 1; i <= 12; i++) {
      timers.current.push(
        window.setTimeout(
          () => {
            setStrike(i);
            audio.sfx.chime();
          },
          700 + i * 430,
        ),
      );
    }
    timers.current.push(window.setTimeout(party, 700 + 13 * 430 + 400));
    return () => {
      clearAll();
      audio.stopMelody();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page finale screen-enter">
      <Fireworks active={phase === "party"} />
      <div className="finale-grid">
        <div className="finale-tree">
          <Tree lit={phase === "party"} />
        </div>
        <div className="finale-side scroll">
          {phase === "count" ? (
            <div className="count-card">
              <ClockArt midnight={false} strike={strike} />
              <div className="count-num" key={strike}>
                {strike > 0 ? strike : "…"}
              </div>
              <p className="count-label">Куранты бьют двенадцать…</p>
              <Button initial onClick={party}>
                Пропустить <IconPlay />
              </Button>
            </div>
          ) : (
            <div className="party-card stagger">
              <h1 className="ny-title">
                С Новым
                <br />
                годом!
              </h1>
              <p className="ny-sub">
                Куранты пробили двенадцать — праздник спасён!
                <br />
                <b>{rank}</b> <IconSparkle className="inline-sparkle" />
              </p>
              <div className="ny-stats">
                <span className="stat-chip">
                  <IconStar className="gold" />
                  <b>{stars}/18</b> звёзд
                </span>
                <span className="stat-chip">
                  <IconClock />
                  <b>{formatMs(state.playMs)}</b> в пути
                </span>
                <span className="stat-chip">
                  <IconSnow />
                  <b>{state.hintsUsed}</b> подсказок
                </span>
                <span className="stat-chip">
                  <IconSparkle />
                  <b>{state.mistakesTotal}</b> ошибок
                </span>
              </div>
              <div className="ny-actions">
                <Button
                  variant="primary"
                  size="lg"
                  initial
                  onClick={() => dispatch({ type: "START_QUEST" })}
                >
                  <IconReplay /> Сыграть ещё раз
                </Button>
                <Button onClick={() => dispatch({ type: "NAV_START" })}>
                  <IconHome /> На главную
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
      <Guide
        text={
          phase === "count"
            ? "Слушай… куранты оживают! Ещё чуть-чуть!"
            : "Ура! С Новым годом! Ты настоящий герой праздника!"
        }
        mood="happy"
      />
      {reduced && phase === "party" && (
        <div className="reduced-glow" aria-hidden />
      )}
    </div>
  );
}
