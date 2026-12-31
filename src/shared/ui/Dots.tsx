import { range } from "@/shared/lib/utils";

export function Dots({
  total,
  current,
  label,
}: {
  total: number;
  current: number;
  label?: string;
}) {
  return (
    <div
      className="round-dots"
      role="status"
      aria-label={label ?? `Раунд ${current + 1} из ${total}`}
    >
      {range(total).map((i) => (
        <i
          key={i}
          className={i < current ? "done" : i === current ? "on" : ""}
        />
      ))}
    </div>
  );
}
