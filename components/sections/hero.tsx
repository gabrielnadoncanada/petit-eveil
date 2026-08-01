import { useTranslations } from "next-intl";
import Image from "next/image";

import { DEFAULT_TRUST_ITEMS } from "@/components/sections/trust-bar";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";

export function Hero() {
  const t = useTranslations("Home");
  const trust = useTranslations("TrustBar");

  return (
    <section className="relative overflow-hidden bg-hero-band">
      {/* On large screens the photograph fills the right of the band edge to
          edge and full height, its left border feathered into the band — see
          moodboard/home.png. Below `lg` it simply stacks under the copy. */}
      <div className="relative aspect-4/3 w-full lg:absolute lg:inset-y-0 lg:right-0 lg:aspect-auto lg:w-[56%]">
        <Image
          src="/demo/tour-v3-2-lifestyle.webp"
          alt={t("heroImageAlt")}
          fill
          priority
          sizes="(min-width: 1024px) 56vw, 100vw"
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-0 hidden w-2/5 bg-gradient-to-r from-hero-band via-hero-band/70 to-transparent lg:block"
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="py-12 lg:w-[46%] lg:py-24">
          {/* The headline carries its own line break, which differs per
              language — English and Spanish do not break in the same place. */}
          <h1 className="text-balance whitespace-pre-line">{t("heroTitle")}</h1>
          <p className="mt-5 max-w-md text-pretty leading-relaxed text-muted-foreground">
            {t("heroDescription")}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              variant="cta"
              className="h-12 px-6"
              nativeButton={false}
              render={<Link href="/shop" />}
            >
              {t("heroPrimaryCta")}
            </Button>
            <Button
              variant="ctaOutline"
              className="h-12 px-6"
              nativeButton={false}
              render={<Link href="/about" />}
            >
              {t("heroSecondaryCta")}
            </Button>
          </div>

          <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-4">
            {DEFAULT_TRUST_ITEMS.map((item) => (
              <li key={item.titleKey} className="flex flex-col gap-1">
                <item.icon
                  className="size-5 text-primary"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <p className="mt-0.5 text-[11px] leading-tight font-medium">
                  {trust(item.titleKey)}
                </p>
                <p className="text-[10px] leading-tight text-muted-foreground">
                  {trust(item.detailKey)}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
