import { BadgeCheckIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";

import { RatingStars } from "@/components/rating-stars";
import { Card, CardContent } from "@/components/ui/card";
import type { ProductReview, Rating } from "@/lib/shopify/types";

export function ProductReviews({
  reviews,
  rating,
}: {
  reviews: ProductReview[];
  rating?: Rating;
}) {
  const t = useTranslations("Reviews");
  const format = useFormatter();

  if (!reviews.length) {
    return null;
  }

  return (
    <section aria-labelledby="reviews-title">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="reviews-title">{t("title")}</h2>
          {rating ? (
            <div className="mt-2 flex items-center gap-2">
              <RatingStars value={rating.value} size="md" showValue />
              <span className="text-sm text-muted-foreground">
                {t("outOf", { count: rating.count })}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      <ul className="mt-8 grid gap-5 md:grid-cols-3">
        {reviews.map((review) => (
          <li key={review.id} className="flex">
            <Card className="w-full">
              <CardContent className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-medium">{review.author}</p>
                  {review.verified ? (
                    <span className="inline-flex items-center gap-1 rounded-4xl bg-secondary px-2 py-0.5 text-[11px] text-primary">
                      <BadgeCheckIcon className="size-3" aria-hidden="true" />
                      {t("verifiedPurchase")}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-2">
                  <RatingStars value={review.rating} />
                  <time
                    dateTime={review.createdAt}
                    className="text-xs text-muted-foreground"
                  >
                    {format.dateTime(new Date(review.createdAt), "monthYear")}
                  </time>
                </div>

                {review.title ? (
                  <p className="text-sm font-medium">{review.title}</p>
                ) : null}

                <p className="text-sm leading-relaxed text-muted-foreground">
                  {review.body}
                </p>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}
