import { ArrowRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";

import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** `collection` is a Shopify handle: a data identifier, never translated. */
const CATEGORIES = [
  {
    titleKey: "fineMotor.title",
    taglineKey: "fineMotor.tagline",
    collection: "motricite-fine",
    image: "/demo/puzzle-bois-animaux-ferme-1-master.webp",
  },
  {
    titleKey: "practicalLife.title",
    taglineKey: "practicalLife.tagline",
    collection: "vie-pratique",
    image: "/demo/bac-transfert-1-master.webp",
  },
  {
    titleKey: "sensory.title",
    taglineKey: "sensory.tagline",
    collection: "sensoriel",
    image: "/demo/boite-permanence-avec-boule-1-master.webp",
  },
  {
    titleKey: "learning.title",
    taglineKey: "learning.tagline",
    collection: "apprentissage",
    image: "/demo/tour-rose-montessori-1-master.webp",
  },
] as const;

export function CategoryCards({ className }: { className?: string }) {
  const t = useTranslations("Categories");

  return (
    <ul className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {CATEGORIES.map((category) => (
        <li key={category.collection}>
          <Link
            href={{
              pathname: "/shop/[collection]",
              params: { collection: category.collection },
            }}
            className="group/category flex h-full flex-col overflow-hidden rounded-xl bg-card ring-1 ring-foreground/8 transition-shadow hover:shadow-medium"
          >
            <div className="relative aspect-4/3 overflow-hidden bg-secondary/30">
              <Image
                src={category.image}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover/category:scale-[1.04]"
              />
            </div>
            <div className="flex flex-1 items-center justify-between gap-3 p-4">
              <div>
                <h3 className="font-display text-lg font-semibold">
                  {t(category.titleKey)}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {t(category.taglineKey)}
                </p>
              </div>
              <ArrowRightIcon
                className="size-4 shrink-0 text-primary transition-transform group-hover/category:translate-x-0.5"
                aria-hidden="true"
              />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
