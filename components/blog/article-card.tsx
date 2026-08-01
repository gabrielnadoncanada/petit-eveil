import { ArrowRightIcon, ClockIcon } from "lucide-react";
import { useFormatter, useTranslations } from "next-intl";
import Image from "next/image";

import { Badge } from "@/components/ui/badge";
import { Link } from "@/i18n/navigation";
import type { Article } from "@/lib/blog";
import { cn } from "@/lib/utils";

export function ArticleCard({
  article,
  featured = false,
  className,
}: {
  article: Article;
  featured?: boolean;
  className?: string;
}) {
  const t = useTranslations("Blog");
  const format = useFormatter();

  return (
    <article
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-medium",
        featured && "lg:flex-row",
        className
      )}
    >
      <div
        className={cn(
          "relative aspect-16/10 shrink-0 overflow-hidden bg-secondary/50",
          featured && "lg:aspect-auto lg:w-1/2"
        )}
      >
        <Image
          src={article.image}
          alt={article.imageAlt ?? article.title}
          fill
          sizes={
            featured
              ? "(min-width: 1024px) 50vw, 100vw"
              : "(min-width: 768px) 33vw, 100vw"
          }
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      </div>

      <div
        className={cn(
          "flex flex-1 flex-col gap-3 p-6",
          featured && "lg:justify-center lg:p-10"
        )}
      >
        <div className="flex flex-wrap items-center gap-2">
          {article.tags.slice(0, 2).map((tag) => (
            <Badge key={tag} variant="secondary">
              {tag}
            </Badge>
          ))}
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <ClockIcon className="size-3" aria-hidden="true" />
            {t("readingTime", { minutes: article.readingMinutes })}
          </span>
        </div>

        <h3 className={cn("text-balance text-xl", featured && "lg:text-3xl")}>
          <Link
            href={{ pathname: "/blog/[handle]", params: { handle: article.handle } }}
            className="before:absolute before:inset-0"
          >
            {article.title}
          </Link>
        </h3>

        <p
          className={cn(
            "line-clamp-3 text-pretty text-sm leading-relaxed text-muted-foreground",
            featured && "lg:text-base"
          )}
        >
          {article.excerpt}
        </p>

        <div className="mt-auto flex items-center justify-between gap-4 pt-2">
          <p className="text-xs text-muted-foreground">
            {article.author} ·{" "}
            <time dateTime={article.publishedAt}>
              {format.dateTime(new Date(article.publishedAt), "long")}
            </time>
          </p>
          <span className="inline-flex items-center gap-1 text-sm font-medium text-primary">
            {t("read")}
            <ArrowRightIcon
              className="size-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </article>
  );
}
