import { useTranslations } from "next-intl";
import Image from "next/image";

import { INSTAGRAM_HANDLE, SOCIAL_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";

const TILES = [
  "/demo/tour-v3-1-master.webp",
  "/demo/arc-en-ciel-1.svg",
  "/demo/blocs-empilage-1.svg",
  "/demo/cuisine-bois-1.svg",
  "/demo/anneaux-empilables-1.svg",
  "/demo/table-activites-1.svg",
  "/demo/planche-equilibre-1.svg",
  "/demo/bac-transfert-1.svg",
];

export function InspirationStrip({ className }: { className?: string }) {
  const t = useTranslations("Inspiration");
  const instagram = SOCIAL_LINKS.find((link) => link.title === "Instagram");

  return (
    <section
      className={cn("text-center", className)}
      aria-labelledby="inspiration-title"
    >
      <h2 id="inspiration-title">{t("title")}</h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        {t("followUs")}{" "}
        {instagram ? (
          <a
            href={instagram.href}
            target="_blank"
            rel="noreferrer noopener"
            className="font-medium text-primary hover:underline"
          >
            {INSTAGRAM_HANDLE}
          </a>
        ) : null}
      </p>

      <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
        {TILES.map((tile, index) => (
          <li key={tile}>
            <div className="relative aspect-square overflow-hidden rounded-md bg-secondary/30">
              <Image
                src={tile}
                alt=""
                fill
                sizes="(min-width: 1024px) 12vw, (min-width: 640px) 25vw, 50vw"
                loading={index < 4 ? undefined : "lazy"}
                className="object-cover transition-transform duration-500 hover:scale-105"
              />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
