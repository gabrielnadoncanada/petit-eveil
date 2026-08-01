import { QuoteIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { RatingStars } from "@/components/rating-stars";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

/**
 * Initials are derived from the translated name rather than stored, so a
 * localised name never disagrees with the avatar next to it.
 */
const TESTIMONIALS = [
  {
    nameKey: "first.name",
    roleKey: "first.role",
    quoteKey: "first.quote",
    rating: 5,
  },
  {
    nameKey: "second.name",
    roleKey: "second.role",
    quoteKey: "second.quote",
    rating: 5,
  },
  {
    nameKey: "third.name",
    roleKey: "third.role",
    quoteKey: "third.quote",
    rating: 5,
  },
] as const;

function initialsOf(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();
}

export function Testimonials({ className }: { className?: string }) {
  const t = useTranslations("Testimonials");

  return (
    <ul className={cn("grid gap-5 md:grid-cols-3", className)}>
      {TESTIMONIALS.map((testimonial) => {
        const name = t(testimonial.nameKey);

        return (
          <li key={testimonial.nameKey} className="flex">
            <Card className="w-full">
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary font-medium text-primary"
                  >
                    {initialsOf(name)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{name}</p>
                    <p className="text-xs text-muted-foreground">
                      {t(testimonial.roleKey)}
                    </p>
                  </div>
                </div>

                <RatingStars value={testimonial.rating} />

                <blockquote className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
                  <QuoteIcon
                    className="size-4 shrink-0 text-taupe"
                    aria-hidden="true"
                  />
                  <p>{t(testimonial.quoteKey)}</p>
                </blockquote>
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
