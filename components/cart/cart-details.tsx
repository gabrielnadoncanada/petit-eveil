"use client";

import {
  ArrowLeftIcon,
  ClockIcon,
  LockIcon,
  RotateCcwIcon,
  ShoppingCartIcon,
  TagIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";

import { redirectToCheckout } from "@/components/cart/actions";
import { useCart } from "@/components/cart/cart-context";
import { DeleteItemButton } from "@/components/cart/delete-item-button";
import { FreeShippingMeter } from "@/components/cart/free-shipping-meter";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { PaymentMethods } from "@/components/icons/payment";
import { Price } from "@/components/price";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Link } from "@/i18n/navigation";
import { DEFAULT_OPTION } from "@/lib/constants";
import { cn } from "@/lib/utils";

const REASSURANCE = [
  { icon: LockIcon, key: "securePayment" },
  { icon: ClockIcon, key: "fastShipping" },
  { icon: RotateCcwIcon, key: "easyReturns" },
] as const;

export function CartDetails({ className }: { className?: string }) {
  const t = useTranslations("Cart");
  const { cart, updateCartItem } = useCart();

  if (!cart || cart.lines.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center gap-4 rounded-xl border border-dashed py-20 text-center",
          className
        )}
      >
        <span className="flex size-16 items-center justify-center rounded-full bg-secondary">
          <ShoppingCartIcon
            className="size-7 text-primary"
            aria-hidden="true"
          />
        </span>
        <div>
          <p className="font-display text-lg">{t("emptyTitle")}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {t("emptyDescription")}
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/shop" />}>
          {t("browseShop")}
        </Button>
      </div>
    );
  }

  const subtotal = Number.parseFloat(cart.cost.subtotalAmount.amount);

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      <FreeShippingMeter subtotal={subtotal} />

      <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start">
        <div className="overflow-hidden rounded-xl bg-card ring-1 ring-foreground/8">
          <div className="hidden grid-cols-[1fr_7rem_9rem_7rem_3rem] gap-4 border-b px-5 py-3 text-xs font-medium text-muted-foreground sm:grid">
            <span>{t("product")}</span>
            <span className="text-right">{t("unitPrice")}</span>
            <span className="text-center">{t("quantity")}</span>
            <span className="text-right">{t("lineSubtotal")}</span>
            <span />
          </div>

          <ul className="divide-y">
            {cart.lines.map((item) => {
              const unitPrice =
                Number.parseFloat(item.cost.totalAmount.amount) / item.quantity;
              const variantLabel = item.merchandise.selectedOptions
                .filter((option) => option.value !== DEFAULT_OPTION)
                .map((option) => option.value)
                .join(" · ");

              const productHref = {
                pathname: "/product/[handle]",
                params: { handle: item.merchandise.product.handle },
              } as const;

              return (
                <li
                  key={item.merchandise.id}
                  className="grid gap-4 p-5 sm:grid-cols-[1fr_7rem_9rem_7rem_3rem] sm:items-center"
                >
                  <div className="flex gap-4">
                    <Link
                      href={productHref}
                      className="shrink-0 overflow-hidden rounded-md border bg-white"
                    >
                      <Image
                        src={item.merchandise.product.featuredImage.url}
                        alt={
                          item.merchandise.product.featuredImage.altText ||
                          item.merchandise.product.title
                        }
                        width={96}
                        height={96}
                        className="size-24 object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-col gap-1">
                      <Link
                        href={productHref}
                        className="text-sm font-medium hover:text-primary"
                      >
                        {item.merchandise.product.title}
                      </Link>
                      {variantLabel ? (
                        <p className="text-xs text-muted-foreground">
                          {variantLabel}
                        </p>
                      ) : null}
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-success">
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-success"
                        />
                        {t("inStock")}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t("deliveryEstimate")}
                      </p>
                    </div>
                  </div>

                  <div className="text-sm sm:text-right">
                    <span className="text-muted-foreground sm:hidden">
                      {t("unitPrice")} :{" "}
                    </span>
                    <Price
                      amount={unitPrice.toFixed(2)}
                      currencyCode={item.cost.totalAmount.currencyCode}
                    />
                  </div>

                  <div className="sm:flex sm:justify-center">
                    <QuantityStepper
                      item={item}
                      optimisticUpdate={updateCartItem}
                    />
                  </div>

                  <div className="text-sm font-medium sm:text-right">
                    <span className="text-muted-foreground sm:hidden">
                      {t("lineSubtotal")} :{" "}
                    </span>
                    <Price
                      amount={item.cost.totalAmount.amount}
                      currencyCode={item.cost.totalAmount.currencyCode}
                    />
                  </div>

                  <div className="sm:flex sm:justify-end">
                    <DeleteItemButton
                      item={item}
                      optimisticUpdate={updateCartItem}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <aside className="flex flex-col gap-6">
          <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/8">
            <h2 className="font-display text-lg font-semibold">
              {t("orderSummary")}
            </h2>

            <dl className="mt-4 flex flex-col gap-3 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t("subtotal")}</dt>
                <dd>
                  <Price
                    amount={cart.cost.subtotalAmount.amount}
                    currencyCode={cart.cost.subtotalAmount.currencyCode}
                  />
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t("shipping")}</dt>
                <dd className="text-muted-foreground">{t("calculatedNext")}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">{t("estimatedTaxes")}</dt>
                <dd>
                  <Price
                    amount={cart.cost.totalTaxAmount.amount}
                    currencyCode={cart.cost.totalTaxAmount.currencyCode}
                  />
                </dd>
              </div>

              <Separator className="my-1" />

              <div className="flex items-center justify-between">
                <dt className="font-display text-base font-semibold">
                  {t("total")}
                </dt>
                <dd>
                  <Price
                    amount={cart.cost.totalAmount.amount}
                    currencyCode={cart.cost.totalAmount.currencyCode}
                    className="font-display text-xl font-semibold"
                    withCurrencyCode
                  />
                </dd>
              </div>
            </dl>

            <form action={redirectToCheckout} className="mt-5">
              <Button type="submit" variant="cta" className="h-12 w-full">
                <LockIcon />
                {t("checkout")}
              </Button>
            </form>

            <PaymentMethods className="mt-4 justify-center" />
          </div>

          <ul className="flex flex-col gap-4">
            {REASSURANCE.map((item) => (
              <li key={item.key} className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary">
                  <item.icon
                    className="size-4 text-primary"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                </span>
                <div>
                  <p className="text-sm font-medium">
                    {t(`reassurance.${item.key}.title`)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t(`reassurance.${item.key}.description`)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <form
          className="flex w-full max-w-sm gap-2"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="relative flex-1">
            <TagIcon
              className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              name="promo"
              placeholder={t("promoCode")}
              aria-label={t("promoCode")}
              className="h-11 rounded-md bg-card pl-9"
            />
          </div>
          <Button type="submit" variant="cta" className="h-11 px-5">
            {t("apply")}
          </Button>
        </form>

        <Button
          variant="ctaOutline"
          className="h-11"
          nativeButton={false}
          render={<Link href="/shop" />}
        >
          <ArrowLeftIcon />
          {t("continueShopping")}
        </Button>
      </div>
    </div>
  );
}
