"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { Image as ProductImage } from "@/lib/shopify/types";
import { cn } from "@/lib/utils";

export function Gallery({
  images,
  title,
}: {
  images: ProductImage[];
  title: string;
}) {
  const t = useTranslations("Product");
  const [index, setIndex] = useState(0);
  const current = images[index];

  if (!current) {
    return (
      <div className="aspect-square w-full rounded-xl bg-secondary/40" />
    );
  }

  const go = (delta: number) => {
    setIndex((previous) => (previous + delta + images.length) % images.length);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="group/gallery relative overflow-hidden rounded-xl border bg-white">
        <div className="relative aspect-square">
          <Image
            key={current.url}
            src={current.url}
            alt={current.altText || title}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>

        {images.length > 1 ? (
          <div className="absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between opacity-0 transition-opacity group-hover/gallery:opacity-100 focus-within:opacity-100">
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              className="rounded-full bg-card/90 backdrop-blur"
              onClick={() => go(-1)}
            >
              <ChevronLeftIcon />
              <span className="sr-only">{t("previousImage")}</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-lg"
              className="rounded-full bg-card/90 backdrop-blur"
              onClick={() => go(1)}
            >
              <ChevronRightIcon />
              <span className="sr-only">{t("nextImage")}</span>
            </Button>
          </div>
        ) : null}
      </div>

      {images.length > 1 ? (
        <ul className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((image, imageIndex) => (
            <li key={image.url} className="shrink-0">
              <button
                type="button"
                onClick={() => setIndex(imageIndex)}
                aria-current={imageIndex === index}
                className={cn(
                  "relative block size-20 overflow-hidden rounded-md border bg-white transition-colors",
                  imageIndex === index
                    ? "border-primary ring-2 ring-primary/20"
                    : "border-border hover:border-primary/40"
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  fill
                  sizes="80px"
                  className="object-cover"
                />
                <span className="sr-only">
                  {t("viewImage", {
                    index: imageIndex + 1,
                    total: images.length,
                  })}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
