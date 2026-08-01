import {
  BrainIcon,
  HeartIcon,
  LeafIcon,
  ShieldCheckIcon,
  TruckIcon,
  UserRoundIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

/**
 * A trust item is an icon plus a message key. The two variants differ only in
 * which sentence they show — `short` under the hero, `long` on a collection —
 * so both live under the same key in `TrustBar`.
 */
export const DEFAULT_TRUST_ITEMS = [
  {
    icon: LeafIcon,
    titleKey: "naturalMaterials.title",
    detailKey: "naturalMaterials.short",
  },
  {
    icon: UserRoundIcon,
    titleKey: "independence.title",
    detailKey: "independence.short",
  },
  { icon: BrainIcon, titleKey: "sensory.title", detailKey: "sensory.short" },
  {
    icon: TruckIcon,
    titleKey: "fastShipping.title",
    detailKey: "fastShipping.short",
  },
] as const;

export const COLLECTION_TRUST_ITEMS = [
  {
    icon: LeafIcon,
    titleKey: "naturalMaterials.title",
    detailKey: "naturalMaterials.long",
  },
  {
    icon: BrainIcon,
    titleKey: "wholeChild.title",
    detailKey: "wholeChild.long",
  },
  {
    icon: HeartIcon,
    titleKey: "chosenWithCare.title",
    detailKey: "chosenWithCare.long",
  },
  {
    icon: ShieldCheckIcon,
    titleKey: "securePayment.title",
    detailKey: "securePayment.long",
  },
] as const;

/**
 * Derived from the two lists rather than declared, so the message keys stay
 * literal all the way into `t()` — a widened `string` would silently switch
 * off the compile-time check on every trust label.
 */
export type TrustItem =
  | (typeof DEFAULT_TRUST_ITEMS)[number]
  | (typeof COLLECTION_TRUST_ITEMS)[number];

export function TrustBar({
  items = DEFAULT_TRUST_ITEMS,
  variant = "plain",
  className,
}: {
  items?: readonly TrustItem[];
  variant?: "plain" | "card";
  className?: string;
}) {
  const t = useTranslations("TrustBar");

  return (
    <ul
      className={cn(
        "grid gap-6 sm:grid-cols-2 lg:grid-cols-4",
        variant === "card" &&
          "rounded-xl bg-secondary/40 p-6 sm:gap-8 sm:p-8 lg:divide-x lg:divide-border",
        className
      )}
    >
      {items.map((item) => (
        <li
          key={item.titleKey}
          className={cn(
            "flex flex-col items-center gap-2 text-center",
            variant === "card" && "lg:px-4"
          )}
        >
          <item.icon
            className="size-6 text-primary"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <p className="text-sm font-medium">{t(item.titleKey)}</p>
          <p className="text-xs leading-relaxed text-muted-foreground">
            {t(item.detailKey)}
          </p>
        </li>
      ))}
    </ul>
  );
}
