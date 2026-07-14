import { Star } from "lucide-react";
import clsx from "clsx";

type Props = {
  value: number;
  onChange: (value: number) => void;
};

export function StarRating({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-0.5" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n === value ? 0 : n)}
          className="rounded p-0.5 text-muted transition hover:text-fg"
          aria-label={`${n} star${n > 1 ? "s" : ""}`}
          aria-pressed={n <= value}
        >
          <Star
            className={clsx(
              "size-3.5",
              n <= value ? "fill-fg text-fg" : "text-star-empty",
            )}
          />
        </button>
      ))}
    </div>
  );
}
