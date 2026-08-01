import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ComponentProps, ReactNode } from "react";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function SectionHeading({
  id,
  title,
  description,
  href,
  linkLabel,
  align = "start",
  className,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  href?: ComponentProps<typeof Link>["href"];
  linkLabel?: string;
  align?: "start" | "center";
  className?: string;
  children?: ReactNode;
}) {
  const t = useTranslations("Common");

  return (
    <div
      className={cn(
        "flex flex-wrap items-end justify-between gap-x-6 gap-y-2",
        align === "center" && "flex-col items-center text-center",
        className
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        <h2 id={id} className="text-balance">
          {title}
        </h2>
        {description ? (
          <p className="mt-2 text-pretty text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>

      {children}

      {href ? (
        <Link
          href={href}
          className="group/link inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
        >
          {linkLabel ?? t("viewAll")}
          <ArrowRightIcon className="size-4 transition-transform group-hover/link:translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
