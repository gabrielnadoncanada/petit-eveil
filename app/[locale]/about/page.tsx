import {
  HandHeartIcon,
  LeafIcon,
  RecycleIcon,
  RulerIcon,
  ShieldCheckIcon,
  SproutIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Image from "next/image";

import { Testimonials } from "@/components/sections/testimonials";
import { ValueProps } from "@/components/sections/value-props";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { alternates } from "@/lib/metadata";

/** Icons pair with the commitment list by position. */
const COMMITMENT_ICONS = [
  LeafIcon,
  ShieldCheckIcon,
  RulerIcon,
  RecycleIcon,
  HandHeartIcon,
  SproutIcon,
];

type Milestone = { year: string; title: string; description: string };
type Commitment = { title: string; description: string };

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: alternates("/about", locale),
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: Locale }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("About");

  // Ordered lists of prose: `raw` keeps them as data so a translator edits one
  // array instead of a numbered set of keys.
  const milestones = t.raw("milestones") as Milestone[];
  const criteria = t.raw("criteria") as string[];
  const commitments = t.raw("commitments") as Commitment[];

  return (
    <>
      <section className="border-b bg-secondary/40">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-20 lg:px-8">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
              {t("eyebrow")}
            </p>
            <h1 className="mt-3 text-balance">{t("title")}</h1>
            <p className="mt-5 text-pretty leading-relaxed text-muted-foreground">
              {t("intro1")}
            </p>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
              {t("intro2")}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                className="h-12 px-6"
                nativeButton={false}
                render={<Link href="/shop" />}
              >
                {t("primaryCta")}
              </Button>
              <Button
                variant="outline"
                className="h-12 px-6"
                nativeButton={false}
                render={<Link href="/blog" />}
              >
                {t("secondaryCta")}
              </Button>
            </div>
          </div>

          <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-card">
            <Image
              src="/demo/cuisine-bois-1-master.webp"
              alt={t("heroImageAlt")}
              fill
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      <section
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        aria-labelledby="milestones-title"
      >
        <h2 id="milestones-title" className="text-balance">
          {t("milestonesTitle")}
        </h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {milestones.map((milestone) => (
            <li key={milestone.year} className="flex flex-col gap-2">
              <span className="font-display text-3xl font-bold text-primary/40">
                {milestone.year}
              </span>
              <Separator className="bg-taupe" />
              <h3 className="mt-1 font-display text-lg font-semibold">
                {milestone.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {milestone.description}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Section ids are English and identical across locales — the footer
          links to `#values` in all three languages. */}
      <ValueProps id="values" />

      <section
        id="criteria"
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 lg:px-8"
        aria-labelledby="criteria-title"
      >
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <div>
            <h2 id="criteria-title" className="text-balance">
              {t("criteriaTitle")}
            </h2>
            <p className="mt-4 text-pretty leading-relaxed text-muted-foreground">
              {t("criteriaIntro")}
            </p>
          </div>

          <ol className="flex flex-col gap-5">
            {criteria.map((criterion, index) => (
              <li key={criterion} className="flex gap-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary font-display text-sm font-semibold text-primary">
                  {index + 1}
                </span>
                <p className="pt-1 leading-relaxed text-muted-foreground">
                  {criterion}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section
        id="commitments"
        className="scroll-mt-24 bg-secondary/40 py-16"
        aria-labelledby="commitments-title"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 id="commitments-title" className="text-balance">
            {t("commitmentsTitle")}
          </h2>
          <p className="mt-3 max-w-2xl text-pretty leading-relaxed text-muted-foreground">
            {t("commitmentsIntro")}
          </p>

          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {commitments.map((commitment, index) => {
              const Icon = COMMITMENT_ICONS[index] ?? LeafIcon;

              return (
                <li key={commitment.title} className="flex flex-col gap-2">
                  <span className="flex size-11 items-center justify-center rounded-full bg-card shadow-soft">
                    <Icon
                      className="size-5 text-primary"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                  </span>
                  <h3 className="mt-1 font-display text-lg font-semibold">
                    {commitment.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {commitment.description}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section
        className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"
        aria-labelledby="about-testimonials-title"
      >
        <h2 id="about-testimonials-title" className="text-balance">
          {t("testimonialsTitle")}
        </h2>
        <Testimonials className="mt-8" />
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl border bg-card px-6 py-12 text-center sm:px-10">
          <h2 className="text-balance">{t("ctaTitle")}</h2>
          <p className="mx-auto mt-3 max-w-xl text-pretty leading-relaxed text-muted-foreground">
            {t("ctaDescription")}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              className="h-12 px-6"
              nativeButton={false}
              render={<Link href="/contact" />}
            >
              {t("ctaWrite")}
            </Button>
            <Button
              variant="outline"
              className="h-12 px-6"
              nativeButton={false}
              render={<Link href="/faq" />}
            >
              {t("ctaFaq")}
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
