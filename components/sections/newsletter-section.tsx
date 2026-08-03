import { useTranslations } from "next-intl";
import Image from "next/image";

import { NewsletterForm } from "@/components/newsletter-form";
import { cn } from "@/lib/utils";

export function NewsletterSection({ className }: { className?: string }) {
  const t = useTranslations("NewsletterSection");

  return (
    <section
      className={cn(
        "grid items-center gap-6 overflow-hidden rounded-2xl bg-secondary/60 p-3 lg:grid-cols-[14rem_1fr_auto] lg:gap-10 lg:p-4",
        className
      )}
      aria-labelledby="newsletter-title"
    >
      <div className="relative hidden aspect-3/2 overflow-hidden rounded-xl bg-card lg:block">
        <Image
          src="/demo/arc-en-ciel-bois-1-master.webp"
          alt=""
          fill
          sizes="14rem"
          className="object-cover"
        />
      </div>

      <div className="px-3 pt-4 lg:px-0 lg:pt-0">
        <h2 id="newsletter-title" className="text-2xl">
          {t("title")}
        </h2>
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          {t("description")}
        </p>
      </div>

      <NewsletterForm className="px-3 pb-4 lg:w-[26rem] lg:px-0 lg:pr-6 lg:pb-0" />
    </section>
  );
}
