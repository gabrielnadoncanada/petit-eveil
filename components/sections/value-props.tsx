import { BrainIcon, HeartHandshakeIcon, LeafIcon, SproutIcon } from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

const VALUES = [
  { icon: LeafIcon, titleKey: "pace.title", bodyKey: "pace.description" },
  {
    icon: SproutIcon,
    titleKey: "independence.title",
    bodyKey: "independence.description",
  },
  {
    icon: BrainIcon,
    titleKey: "development.title",
    bodyKey: "development.description",
  },
  { icon: HeartHandshakeIcon, titleKey: "bond.title", bodyKey: "bond.description" },
] as const;

export function ValueProps({
  id,
  className,
}: {
  id?: string;
  className?: string;
}) {
  const t = useTranslations("ValueProps");

  return (
    <section
      id={id}
      className={cn("scroll-mt-24 bg-secondary/40 py-16 sm:py-20", className)}
      aria-labelledby="values-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="values-title" className="text-center text-balance">
          {t("title")}
        </h2>

        <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {VALUES.map((value) => (
            <li
              key={value.titleKey}
              className="flex flex-col items-center gap-3 text-center"
            >
              {/* No chip behind the mark — the mockup sets the illustration
                  straight on the sand band. */}
              <value.icon
                className="size-14 text-primary/80"
                strokeWidth={1}
                aria-hidden="true"
              />
              <h3 className="font-display text-lg font-semibold">
                {t(value.titleKey)}
              </h3>
              <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                {t(value.bodyKey)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
