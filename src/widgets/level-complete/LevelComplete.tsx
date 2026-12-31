import { useEffect } from "react";
import { LEVELS } from "@/entities/game";
import { useAudio } from "@/shared/api/audio";
import { range } from "@/shared/lib";
import { Button, IconNote, IconReplay, Modal, StarsRow } from "@/shared/ui";

interface Props {
  levelIndex: number;
  stars: number;
  mistakes: number;
  isLast: boolean;
  onNext: () => void;
  onReplay: () => void;
}

export function LevelComplete({
  levelIndex,
  stars,
  mistakes,
  isLast,
  onNext,
  onReplay,
}: Props) {
  const audio = useAudio();
  const level = LEVELS[levelIndex];

  useEffect(() => {
    const timers: number[] = [];
    timers.push(window.setTimeout(() => audio.sfx.sleigh(), 200));
    range(stars).forEach((i) =>
      timers.push(window.setTimeout(() => audio.sfx.star(), 350 + i * 280)),
    );
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal label="Испытание пройдено">
      <div className="lc">
        <div className="lc-kicker">Испытание пройдено!</div>
        <h2>{level.title}</h2>
        <StarsRow value={stars} big />
        <div className="lc-note" style={{ color: level.color }}>
          <IconNote /> <span>Нота курантов №{levelIndex + 1} найдена!</span>
        </div>
        <p className="lc-sub">
          {mistakes === 0
            ? "Без единой ошибки — блестяще!"
            : `Ошибок: ${mistakes}. Звёзды можно улучшить, переиграв испытание.`}
        </p>
        <div className="lc-actions">
          <Button variant="primary" size="lg" initial onClick={onNext}>
            {isLast ? "Встретить Новый год!" : "Продолжить путь"}
          </Button>
          <Button onClick={onReplay}>
            <IconReplay /> Переиграть
          </Button>
        </div>
      </div>
    </Modal>
  );
}
