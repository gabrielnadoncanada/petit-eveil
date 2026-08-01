import { useFormatter, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { Separator } from "@/components/ui/separator";

/**
 * `body` is an HTML fragment coming from `messages/`, not from a user or a
 * merchant: keeping the markup inside the message is what lets a translator
 * move a `<strong>` where their language actually needs it, instead of
 * inheriting French sentence structure through JSX.
 */
export type LegalSection = {
  id: string;
  title: string;
  body: string;
};

/**
 * Shared shell for the legal routes: header band, sticky table of contents and
 * numbered sections. The prose classes live here so the three pages cannot
 * drift apart.
 */
export function LegalPage({
  eyebrow,
  title,
  description,
  lastUpdated,
  sections,
  footer,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  lastUpdated: string;
  sections: LegalSection[];
  footer?: ReactNode;
}) {
  const t = useTranslations("Legal");
  const format = useFormatter();

  return (
    <>
      <div className="border-b bg-secondary/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            {eyebrow ?? t("eyebrow")}
          </p>
          <h1 className="mt-3 text-balance">{title}</h1>
          <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {description}
          </p>
          <p className="mt-4 text-sm text-muted-foreground">
            {t("lastUpdated", {
              date: format.dateTime(new Date(lastUpdated), "long"),
            })}
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[16rem_1fr] lg:gap-16">
          <nav
            aria-label={t("tableOfContents")}
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <p className="font-display text-base font-semibold">
              {t("tableOfContents")}
            </p>
            <ol className="mt-4 flex flex-col gap-2">
              {sections.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="max-w-3xl">
            {sections.map((section, index) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-title`}
                className="scroll-mt-28"
              >
                {index > 0 ? <Separator className="my-8" /> : null}
                <h2 id={`${section.id}-title`} className="text-2xl">
                  {section.title}
                </h2>
                <div
                  dangerouslySetInnerHTML={{ __html: section.body }}
                  className="mt-4 flex flex-col gap-4 leading-relaxed text-muted-foreground [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_li]:relative [&_li]:pl-5 [&_strong]:font-medium [&_strong]:text-foreground [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2 [&_li]:before:absolute [&_li]:before:top-[0.6em] [&_li]:before:left-0 [&_li]:before:size-1.5 [&_li]:before:rounded-full [&_li]:before:bg-sage [&_li]:before:content-['']"
                />
              </section>
            ))}

            {footer ? (
              <>
                <Separator className="my-10" />
                <div className="text-sm text-muted-foreground">{footer}</div>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
