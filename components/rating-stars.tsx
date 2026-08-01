import { StarIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const SIZES = {
  sm: "size-3.5",
  md: "size-4",
  lg: "size-5",
} as const;

/**
 * Five stars with a clipped overlay for the fractional part, so 4.6 renders as
 * four and a bit rather than rounding to a whole star.
 */
export function RatingStars({
  value,
  count,
  size = "sm",
  showValue = false,
  className,
}: {
  value: number;
  count?: number;
  size?: keyof typeof SIZES;
  showValue?: boolean;
  className?: string;
}) {
  const t = useTranslations("Reviews");
  const format = useFormatter();

  const clamped = Math.max(0, Math.min(5, value));
  // `4.6` reads as `4,6` in French and Spanish.
  const displayValue = format.number(clamped, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

  const label =
    count !== undefined
      ? t("ratingLabelWithCount", { value: displayValue, count })
      : t("ratingLabel", { value: displayValue });

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span
        className="relative inline-flex shrink-0"
        role="img"
        aria-label={label}
      >
        <span className="flex gap-0.5 text-taupe">
          {Array.from({ length: 5 }, (_, index) => (
            <StarIcon key={index} className={SIZES[size]} aria-hidden="true" />
          ))}
        </span>
        <span
          className="absolute inset-0 flex gap-0.5 overflow-hidden text-star"
          style={{ width: `${(clamped / 5) * 100}%` }}
          aria-hidden="true"
        >
          {Array.from({ length: 5 }, (_, index) => (
            <StarIcon
              key={index}
              className={cn(SIZES[size], "shrink-0 fill-current")}
            />
          ))}
        </span>
      </span>

      {showValue ? (
        <span className="text-sm font-medium tabular-nums">{displayValue}</span>
      ) : null}

      {count !== undefined ? (
        <span className="text-xs text-muted-foreground tabular-nums">
          ({format.number(count)})
        </span>
      ) : null}
    </span>
  );
}
