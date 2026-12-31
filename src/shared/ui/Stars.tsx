import { range } from "@/shared/lib/utils";
import { IconStar } from "./icons";

export function StarsRow({
  value,
  max = 3,
  big = false,
}: {
  value: number;
  max?: number;
  big?: boolean;
}) {
  return (
    <span
      className={`stars ${big ? "big" : ""}`}
      aria-label={`Звёзды: ${value} из ${max}`}
    >
      {range(max).map((i) => (
        <IconStar
          key={i}
          className={i < value ? "on" : ""}
          style={big ? { animationDelay: `${0.3 + i * 0.28}s` } : undefined}
        />
      ))}
    </span>
  );
}
