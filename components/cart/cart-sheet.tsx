"use client";

import { LockIcon, ShoppingCartIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useEffect } from "react";

import {
  createCartAndSetCookie,
  redirectToCheckout,
} from "@/components/cart/actions";
import { useCart } from "@/components/cart/cart-context";
import { DeleteItemButton } from "@/components/cart/delete-item-button";
import { FreeShippingMeter } from "@/components/cart/free-shipping-meter";
import { QuantityStepper } from "@/components/cart/quantity-stepper";
import { Price } from "@/components/price";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Link } from "@/i18n/navigation";
import { DEFAULT_OPTION } from "@/lib/constants";

export function CartSheet() {
  const t = useTranslations("Cart");
  const { cart, updateCartItem, isCartOpen, setCartOpen } = useCart();

  useEffect(() => {
    if (!cart) {
      createCartAndSetCookie();
    }
  }, [cart]);

  const open = isCartOpen;
  const setOpen = setCartOpen;

  const subtotal = Number.parseFloat(cart?.cost.subtotalAmount.amount ?? "0");
  const isEmpty = !cart || cart.lines.length === 0;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon-lg"
            className="relative rounded-full"
          />
        }
      >
        <ShoppingCartIcon className="size-5" />
        {cart?.totalQuantity ? (
          <span className="absolute -top-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full bg-terracotta text-[10px] font-semibold text-white tabular-nums">
            {cart.totalQuantity}
          </span>
        ) : null}
        <span className="sr-only">
          {cart?.totalQuantity
            ? t("triggerFilled", { count: cart.totalQuantity })
            : t("triggerEmpty")}
        </span>
      </SheetTrigger>

      <SheetContent className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b p-5">
          <SheetTitle className="font-display text-xl">
            {t("title")}
            {cart?.totalQuantity ? (
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                ({cart.totalQuantity})
              </span>
            ) : null}
          </SheetTitle>
        </SheetHeader>

        {isEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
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
            <Button
              nativeButton={false}
              render={<Link href="/shop" />}
              onClick={() => setOpen(false)}
            >
              {t("browseShop")}
            </Button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4">
              <FreeShippingMeter subtotal={subtotal} className="pb-4" />
              <Separator />

              <ul className="divide-y">
                {/* Insertion order, like the cart page. Sorting here used to
                    mutate the shared `lines` array and desynchronised the two
                    views, which surfaced as a hydration mismatch. */}
                {cart.lines.map((item) => {
                  const variantLabel = item.merchandise.selectedOptions
                    .filter((option) => option.value !== DEFAULT_OPTION)
                    .map((option) => `${option.name} : ${option.value}`)
                    .join(" · ");

                  const productHref = {
                    pathname: "/product/[handle]",
                    params: { handle: item.merchandise.product.handle },
                  } as const;

                  return (
                    <li key={item.merchandise.id} className="flex gap-3 py-4">
                      <Link
                        href={productHref}
                        onClick={() => setOpen(false)}
                        className="shrink-0 overflow-hidden rounded-md border bg-white"
                      >
                        <Image
                          src={item.merchandise.product.featuredImage.url}
                          alt={
                            item.merchandise.product.featuredImage.altText ||
                            item.merchandise.product.title
                          }
                          width={80}
                          height={80}
                          className="size-20 object-cover"
                        />
                      </Link>

                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={productHref}
                            onClick={() => setOpen(false)}
                            className="text-sm leading-snug font-medium hover:text-primary"
                          >
                            {item.merchandise.product.title}
                          </Link>
                          <DeleteItemButton
                            item={item}
                            optimisticUpdate={updateCartItem}
                          />
                        </div>

                        {variantLabel ? (
                          <p className="text-xs text-muted-foreground">
                            {variantLabel}
                          </p>
                        ) : null}

                        <div className="mt-1 flex items-center justify-between gap-2">
                          <QuantityStepper
                            item={item}
                            optimisticUpdate={updateCartItem}
                          />
                          <Price
                            amount={item.cost.totalAmount.amount}
                            currencyCode={item.cost.totalAmount.currencyCode}
                            className="text-sm"
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="border-t bg-card p-5">
              <dl className="flex flex-col gap-2 text-sm">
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
                  <dd className="text-muted-foreground">
                    {t("calculatedNext")}
                  </dd>
                </div>
                <Separator className="my-1" />
                <div className="flex items-center justify-between text-base">
                  <dt className="font-display font-semibold">
                    {t("estimatedTotal")}
                  </dt>
                  <dd>
                    <Price
                      amount={cart.cost.totalAmount.amount}
                      currencyCode={cart.cost.totalAmount.currencyCode}
                      className="font-display text-lg font-semibold"
                      withCurrencyCode
                    />
                  </dd>
                </div>
              </dl>

              <form action={redirectToCheckout} className="mt-4">
                <Button type="submit" variant="cta" className="h-12 w-full">
                  <LockIcon />
                  {t("checkout")}
                </Button>
              </form>

              <Button
                variant="ghost"
                className="mt-2 w-full"
                nativeButton={false}
                render={<Link href="/cart" />}
                onClick={() => setOpen(false)}
              >
                {t("viewFullCart")}
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
