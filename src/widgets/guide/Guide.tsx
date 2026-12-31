import { GuideMood } from "@/features/tasks";
import { Snowman } from "@/shared/ui";

export function Guide({
  text,
  mood = "info",
}: {
  text: string;
  mood?: GuideMood;
}) {
  return (
    <div className={`guide mood-${mood}`}>
      <div className="guide-avatar" key={`av-${text}-${mood}`}>
        <Snowman />
      </div>
      <div className="guide-bubble" key={text} role="status" aria-live="polite">
        <span className="guide-name">Снеговик Пломбир</span>
        <p>{text}</p>
      </div>
    </div>
  );
}
